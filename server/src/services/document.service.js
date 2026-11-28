import { ApiError } from '../utils/ApiError.js';
import * as documentRepository from '../repositories/document.repository.js';
import { logActivity } from './activity.service.js';

export async function createDocument(userId, data) {
  const doc = await documentRepository.createDocument({
    userId,
    ...data
  });

  await logActivity(userId, 'document_created', 'document', doc.id, { title: doc.title });

  return doc;
}

export async function listDocuments(userId, query) {
  return documentRepository.listDocuments({
    userId,
    ...query
  });
}

export async function getDocumentById(id, userId) {
  const doc = await documentRepository.findDocumentById(id);
  if (!doc || doc.user_id !== userId) {
    throw ApiError.notFound('Document not found or access denied.');
  }
  return doc;
}

export async function updateDocument(id, userId, data) {
  const existing = await documentRepository.findDocumentById(id);
  if (!existing || existing.user_id !== userId) {
    throw ApiError.notFound('Document not found or access denied.');
  }

  if (existing.version !== data.version) {
    throw ApiError.conflict(
      'Document has been modified by another session. Please reload to resolve conflicts.',
      'VERSION_CONFLICT'
    );
  }

  const updated = await documentRepository.updateDocument(id, userId, data.version, data);
  if (!updated) {
    throw ApiError.conflict(
      'Document update conflict. The document version is stale.',
      'VERSION_CONFLICT'
    );
  }

  let eventType = 'document_updated';
  if (data.status === 'ready' && existing.status !== 'ready') {
    eventType = 'document_marked_ready';
  } else if (data.status === 'archived' && existing.status !== 'archived') {
    eventType = 'document_archived';
  } else if (data.status === 'draft' && existing.status === 'archived') {
    eventType = 'document_restored';
  }

  await logActivity(userId, eventType, 'document', updated.id, {
    title: updated.title,
    version: updated.version,
    status: updated.status
  });

  return updated;
}

export async function deleteDocument(id, userId) {
  const existing = await documentRepository.findDocumentById(id);
  if (!existing || existing.user_id !== userId) {
    throw ApiError.notFound('Document not found or access denied.');
  }

  const deleted = await documentRepository.deleteDocument(id, userId);
  if (!deleted) {
    throw ApiError.internal('Failed to delete document.');
  }

  await logActivity(userId, 'document_deleted', 'document', id, { title: existing.title });
  return true;
}

export async function duplicateDocument(id, userId) {
  const existing = await documentRepository.findDocumentById(id);
  if (!existing || existing.user_id !== userId) {
    throw ApiError.notFound('Document not found or access denied.');
  }

  const newTitle = `${existing.title} (Copy)`;
  const duplicated = await documentRepository.createDocument({
    userId,
    title: newTitle.slice(0, 200),
    subject: existing.subject,
    topic: existing.topic,
    content: existing.content,
    learningObjectives: existing.learning_objectives,
    tags: existing.tags,
    status: 'draft'
  });

  await logActivity(userId, 'document_duplicated', 'document', duplicated.id, {
    sourceId: id,
    title: duplicated.title
  });

  return duplicated;
}
