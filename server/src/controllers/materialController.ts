import { Response } from 'express';
import Material from '../models/Material';
import { sendSuccess, sendError } from '../utils/response';

export const getMaterialsByProject = async (req: any, res: Response) => {
  try {
    const materials = await Material.find({ project: req.params.projectId, createdBy: req.user._id }).sort({ purchaseDate: -1 });
    return sendSuccess(res, 200, 'Materials retrieved', materials);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch materials');
  }
};

export const createMaterial = async (req: any, res: Response) => {
  try {
    const material = await Material.create({
      ...req.body,
      project: req.params.projectId,
      createdBy: req.user._id,
      totalCost: Number(req.body.quantity || 0) * Number(req.body.pricePerUnit || 0),
    });
    return sendSuccess(res, 201, 'Material created successfully', material);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Material creation failed');
  }
};

export const updateMaterial = async (req: any, res: Response) => {
  try {
    const material = await Material.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!material) {
      return sendError(res, 404, 'Material not found');
    }
    const update = {
      ...req.body,
      totalCost: Number(req.body.quantity || material.quantity) * Number(req.body.pricePerUnit || material.pricePerUnit),
    };
    const updated = await Material.findByIdAndUpdate(material._id, update, { new: true });
    return sendSuccess(res, 200, 'Material updated successfully', updated);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Material update failed');
  }
};

export const deleteMaterial = async (req: any, res: Response) => {
  try {
    const material = await Material.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!material) {
      return sendError(res, 404, 'Material not found');
    }
    await material.deleteOne();
    return sendSuccess(res, 200, 'Material deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Material deletion failed');
  }
};
