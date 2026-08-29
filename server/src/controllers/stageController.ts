import { Response } from 'express';
import ConstructionStage from '../models/ConstructionStage';
import Expense from '../models/Expense';
import { sendSuccess, sendError } from '../utils/response';

export const getStagesByProject = async (req: any, res: Response) => {
  try {
    const stages = await ConstructionStage.find({ project: req.params.projectId }).sort({ order: 1 });
    return sendSuccess(res, 200, 'Stages retrieved', stages);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch stages');
  }
};

export const createStage = async (req: any, res: Response) => {
  try {
    const stage = await ConstructionStage.create({
      ...req.body,
      project: req.params.projectId,
      actualCost: req.body.actualCost || 0,
      progress: req.body.progress || 0,
    });
    return sendSuccess(res, 201, 'Stage created successfully', stage);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Stage creation failed');
  }
};

export const updateStage = async (req: any, res: Response) => {
  try {
    const stage = await ConstructionStage.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!stage) {
      return sendError(res, 404, 'Stage not found');
    }

    const totalExpenses = await Expense.aggregate([
      { $match: { stage: stage._id } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    if (totalExpenses[0]) {
      stage.actualCost = totalExpenses[0].total;
      await stage.save();
    }

    return sendSuccess(res, 200, 'Stage updated successfully', stage);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Stage update failed');
  }
};

export const deleteStage = async (req: any, res: Response) => {
  try {
    const stage = await ConstructionStage.findById(req.params.id);
    if (!stage) {
      return sendError(res, 404, 'Stage not found');
    }
    await stage.deleteOne();
    return sendSuccess(res, 200, 'Stage deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Stage deletion failed');
  }
};
