import { Response } from 'express';
import Project from '../models/Project';
import Expense from '../models/Expense';
import ConstructionStage from '../models/ConstructionStage';
import { sendSuccess, sendError } from '../utils/response';

export const getDashboard = async (req: any, res: Response) => {
  try {
    const project = await Project.findOne({ _id: req.params.projectId, user: req.user._id });
    if (!project) {
      return sendError(res, 404, 'Project not found');
    }

    const expenses = await Expense.find({ project: req.params.projectId, createdBy: req.user._id });
    const stages = await ConstructionStage.find({ project: req.params.projectId });

    const totalSpent = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
    const remainingBudget = Number(project.estimatedBudget || 0) - totalSpent;
    const pending = expenses.filter((expense) => expense.paymentStatus !== 'Paid').reduce((sum, expense) => sum + Number(expense.amount || 0), 0);

    return sendSuccess(res, 200, 'Dashboard data retrieved', {
      totalBudget: Number(project.estimatedBudget || 0),
      totalSpent,
      remainingBudget,
      pending,
      expensePercentage: project.estimatedBudget ? (totalSpent / project.estimatedBudget) * 100 : 0,
      stages,
      recentExpenses: expenses.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8),
    });
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Dashboard failed to load');
  }
};
