import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import DocumentModel from '../models/Document';
import { sendSuccess, sendError } from '../utils/response';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname.replace(/\s+/g, '-')}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
}).single('file');

export const getDocumentsByProject = async (req: any, res: Response) => {
  try {
    const documents = await DocumentModel.find({ project: req.params.projectId, uploadedBy: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Documents retrieved', documents);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch documents');
  }
};

export const createDocument = async (req: any, res: Response) => {
  try {
    const { originalname, filename, size, mimetype } = req.file || {};
    if (!req.file) {
      return sendError(res, 400, 'Document file is required');
    }

    const document = await DocumentModel.create({
      project: req.params.projectId,
      name: originalname,
      type: mimetype,
      fileUrl: `/uploads/${filename}`,
      fileSize: size,
      uploadedBy: req.user._id,
    });

    return sendSuccess(res, 201, 'Document uploaded successfully', document);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Document upload failed');
  }
};

export const deleteDocument = async (req: any, res: Response) => {
  try {
    const document = await DocumentModel.findOne({ _id: req.params.id, uploadedBy: req.user._id });
    if (!document) {
      return sendError(res, 404, 'Document not found');
    }
    const filePath = path.join(__dirname, '../../uploads', path.basename(document.fileUrl));
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    await document.deleteOne();
    return sendSuccess(res, 200, 'Document deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Document deletion failed');
  }
};
