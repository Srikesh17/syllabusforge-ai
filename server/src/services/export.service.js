import { ApiError } from '../utils/ApiError.js';
import { exportConfig } from '../config/exportConfig.js';
import { buildExportFilename } from '../utils/filenameSanitizer.js';
import * as assessmentVersionRepository from '../repositories/assessmentVersion.repository.js';
import * as exportRepository from '../repositories/export.repository.js';
import { buildProjectedAssessment } from './assessmentProjection.service.js';
import { exportAssessmentToPdf } from './exporters/pdf.exporter.js';
import { exportAssessmentToCsv } from './exporters/csv.exporter.js';
import { exportAssessmentToJson } from './exporters/json.exporter.js';
import { logActivity } from './activity.service.js';

export async function generateVersionExport(userId, versionId, { format, variant }) {
  if (!exportConfig.enabled) {
    throw new ApiError(503, 'Assessment export is currently disabled.');
  }

  const version = await assessmentVersionRepository.findVersionById(versionId, userId);
  if (!version) {
    throw new ApiError(404, 'Published assessment version not found or access denied.');
  }

  const dailyCount = await exportRepository.countDailyExportsForUser(userId);
  if (dailyCount >= exportConfig.dailyLimit) {
    throw new ApiError(429, `Daily export limit of ${exportConfig.dailyLimit} reached.`, 'DAILY_EXPORT_LIMIT');
  }

  const items = await assessmentVersionRepository.listVersionItems(versionId);
  const projected = buildProjectedAssessment(version, items, variant);

  const fileName = buildExportFilename({
    title: version.title,
    versionNumber: version.version_number,
    variant,
    format
  });
  const mimeType = exportConfig.mimeTypes[format];

  const exportRecord = await exportRepository.createExportRecord({
    assessmentVersionId: versionId,
    userId,
    exportFormat: format,
    exportVariant: variant,
    fileName,
    mimeType
  });

  try {
    let buffer;
    if (format === 'pdf') {
      buffer = await exportAssessmentToPdf(projected);
    } else if (format === 'csv') {
      buffer = exportAssessmentToCsv(projected);
    } else {
      buffer = exportAssessmentToJson(projected);
    }

    if (buffer.length > exportConfig.maxFileSizeBytes) {
      throw new ApiError(413, 'Generated export exceeds maximum allowed file size.');
    }

    const completed = await exportRepository.completeExportRecord(exportRecord.id, buffer.length);

    await logActivity(userId, 'assessment_exported', 'assessment_export', completed.id, {
      versionId,
      format,
      variant,
      fileSizeBytes: buffer.length
    });

    return {
      exportRecord: completed,
      buffer,
      fileName,
      mimeType
    };
  } catch (err) {
    await exportRepository.failExportRecord(exportRecord.id, err.message || 'Export failed');
    throw err;
  }
}

export async function listExports(userId, filters) {
  return exportRepository.listExports(userId, filters);
}

export async function getExportById(userId, exportId) {
  const record = await exportRepository.findExportById(exportId, userId);
  if (!record) {
    throw new ApiError(404, 'Export record not found or access denied.');
  }
  return record;
}
