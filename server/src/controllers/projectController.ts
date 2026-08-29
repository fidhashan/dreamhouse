import { Request, Response } from 'express';
import Project from '../models/Project';
import ConstructionStage from '../models/ConstructionStage';
import Expense from '../models/Expense';
import Material from '../models/Material';
import Labor from '../models/Labor';
import Vendor from '../models/Vendor';
import Payment from '../models/Payment';
import DocumentModel from '../models/Document';
import { sendSuccess, sendError } from '../utils/response';

export const getProjects = async (req: any, res: Response) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Projects retrieved', projects);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch projects');
  }
};

export const createProject = async (req: any, res: Response) => {
  try {
    const { name, description, location, estimatedBudget, startDate, expectedCompletionDate, status } = req.body;

    if (!name || !estimatedBudget) {
      return sendError(res, 400, 'Project name and budget are required');
    }

    const project = await Project.create({
      user: req.user._id,
      name,
      description,
      location,
      estimatedBudget,
      startDate,
      expectedCompletionDate,
      status: status || 'Planning',
    });

    const defaultStages = [
      'Planning & Design', 'Land Preparation', 'Foundation', 'Basement', 'Structure', 'Walls', 'Roofing', 'Plumbing', 'Electrical', 'Flooring', 'Doors & Windows', 'Painting', 'Kitchen', 'Bathroom', 'Interior', 'Exterior', 'Landscaping', 'Final Works',
    ];

    const stageDocs = defaultStages.map((stageName, index) => ({
      project: project._id,
      name: stageName,
      estimatedBudget: 0,
      actualCost: 0,
      progress: 0,
      status: 'Not Started',
      order: index,
    }));

    await ConstructionStage.insertMany(stageDocs);

    return sendSuccess(res, 201, 'Project created successfully', project);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Project creation failed');
  }
};

export const getProjectById = async (req: any, res: Response) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) {
      return sendError(res, 404, 'Project not found');
    }
    return sendSuccess(res, 200, 'Project retrieved', project);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch project');
  }
};

export const updateProject = async (req: any, res: Response) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) {
      return sendError(res, 404, 'Project not found');
    }

    const updated = await Project.findByIdAndUpdate(project._id, req.body, { new: true });
    return sendSuccess(res, 200, 'Project updated successfully', updated);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Project update failed');
  }
};

export const deleteProject = async (req: any, res: Response) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) {
      return sendError(res, 404, 'Project not found');
    }

    await ConstructionStage.deleteMany({ project: project._id });
    await Expense.deleteMany({ project: project._id });
    await Material.deleteMany({ project: project._id });
    await Labor.deleteMany({ project: project._id });
    await Vendor.deleteMany({ project: project._id });
    await Payment.deleteMany({ project: project._id });
    await DocumentModel.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(project._id);

    return sendSuccess(res, 200, 'Project deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Project deletion failed');
  }
};
