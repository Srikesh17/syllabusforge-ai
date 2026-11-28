import * as documentService from '../services/document.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function create(req, res, next) {
  try {
    const doc = await documentService.createDocument(req.user.id, req.body);
    return ApiResponse.success(res, doc, 201, 'Document created successfully.');
  } catch (err) {
    next(err);
  }
}

export async function list(req, res, next) {
  try {
    const result = await documentService.listDocuments(req.user.id, req.query);
    return ApiResponse.success(res, result);
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const doc = await documentService.getDocumentById(req.params.id, req.user.id);
    return ApiResponse.success(res, doc);
  } catch (err) {
    next(err);
  }
}

export async function update(req, res, next) {
  try {
    const updated = await documentService.updateDocument(req.params.id, req.user.id, req.body);
    return ApiResponse.success(res, updated, 200, 'Document updated successfully.');
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    await documentService.deleteDocument(req.params.id, req.user.id);
    return ApiResponse.success(res, null, 200, 'Document deleted successfully.');
  } catch (err) {
    next(err);
  }
}

export async function duplicate(req, res, next) {
  try {
    const duplicated = await documentService.duplicateDocument(req.params.id, req.user.id);
    return ApiResponse.success(res, duplicated, 201, 'Document duplicated successfully.');
  } catch (err) {
    next(err);
  }
}
