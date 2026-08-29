import { Request, Response } from 'express';
import Expense from '../models/Expense';
import ConstructionStage from '../models/ConstructionStage';
import { sendSuccess, sendError } from '../utils/response';

export const getExpensesByProject = async (req: any, res: Response) => {
  try {
    const expenses = await Expense.find({ project: req.params.projectId, createdBy: req.user._id }).sort({ date: -1 });
    return sendSuccess(res, 200, 'Expenses retrieved', expenses);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch expenses');
  }
};

export const createExpense = async (req: any, res: Response) => {
  try {
    const expense = await Expense.create({
      ...req.body,
      project: req.params.projectId,
      createdBy: req.user._id,
    });

    if (expense.stage) {
      const total = await Expense.aggregate([
        { $match: { stage: expense.stage } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);
      const stage = await ConstructionStage.findById(expense.stage);
      if (stage) {
        stage.actualCost = total[0]?.total || 0;
        await stage.save();
      }
    }

    return sendSuccess(res, 201, 'Expense created successfully', expense);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Expense creation failed');
  }
};

export const getExpenseById = async (req: any, res: Response) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!expense) {
      return sendError(res, 404, 'Expense not found');
    }
    return sendSuccess(res, 200, 'Expense retrieved', expense);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch expense');
  }
};

export const updateExpense = async (req: any, res: Response) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!expense) {
      return sendError(res, 404, 'Expense not found');
    }

    const updated = await Expense.findByIdAndUpdate(expense._id, req.body, { new: true });
    return sendSuccess(res, 200, 'Expense updated successfully', updated);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Expense update failed');
  }
};

export const deleteExpense = async (req: any, res: Response) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!expense) {
      return sendError(res, 404, 'Expense not found');
    }
    await expense.deleteOne();
    return sendSuccess(res, 200, 'Expense deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Expense deletion failed');
  }
};
