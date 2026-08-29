import { Response } from 'express';
import Labor from '../models/Labor';
import { sendSuccess, sendError } from '../utils/response';

export const getLaborsByProject = async (req: any, res: Response) => {
  try {
    const labor = await Labor.find({ project: req.params.projectId, createdBy: req.user._id }).sort({ startDate: -1 });
    return sendSuccess(res, 200, 'Labor records retrieved', labor);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch labor records');
  }
};

export const createLabor = async (req: any, res: Response) => {
  try {
    const dailyRate = Number(req.body.dailyRate || 0);
    const daysWorked = Number(req.body.daysWorked || 0);
    const paidAmount = Number(req.body.paidAmount || 0);
    const totalAmount = dailyRate * daysWorked;
    const pendingAmount = totalAmount - paidAmount;

    const labor = await Labor.create({
      ...req.body,
      project: req.params.projectId,
      createdBy: req.user._id,
      totalAmount,
      pendingAmount,
    });
    return sendSuccess(res, 201, 'Labor record created successfully', labor);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Labor creation failed');
  }
};

export const updateLabor = async (req: any, res: Response) => {
  try {
    const labor = await Labor.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!labor) {
      return sendError(res, 404, 'Labor record not found');
    }

    const dailyRate = Number(req.body.dailyRate || labor.dailyRate);
    const daysWorked = Number(req.body.daysWorked || labor.daysWorked);
    const paidAmount = Number(req.body.paidAmount || labor.paidAmount);
    const totalAmount = dailyRate * daysWorked;
    const pendingAmount = totalAmount - paidAmount;

    const updated = await Labor.findByIdAndUpdate(
      labor._id,
      { ...req.body, totalAmount, pendingAmount },
      { new: true },
    );
    return sendSuccess(res, 200, 'Labor record updated successfully', updated);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Labor update failed');
  }
};

export const deleteLabor = async (req: any, res: Response) => {
  try {
    const labor = await Labor.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!labor) {
      return sendError(res, 404, 'Labor record not found');
    }
    await labor.deleteOne();
    return sendSuccess(res, 200, 'Labor record deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Labor deletion failed');
  }
};
