import { Response } from 'express';
import Vendor from '../models/Vendor';
import { sendSuccess, sendError } from '../utils/response';

export const getVendorsByProject = async (req: any, res: Response) => {
  try {
    const vendors = await Vendor.find({ project: req.params.projectId, createdBy: req.user._id }).sort({ createdAt: -1 });
    return sendSuccess(res, 200, 'Vendors retrieved', vendors);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch vendors');
  }
};

export const createVendor = async (req: any, res: Response) => {
  try {
    const vendor = await Vendor.create({
      ...req.body,
      project: req.params.projectId,
      createdBy: req.user._id,
    });
    return sendSuccess(res, 201, 'Vendor created successfully', vendor);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Vendor creation failed');
  }
};

export const updateVendor = async (req: any, res: Response) => {
  try {
    const vendor = await Vendor.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!vendor) {
      return sendError(res, 404, 'Vendor not found');
    }
    const updated = await Vendor.findByIdAndUpdate(vendor._id, req.body, { new: true });
    return sendSuccess(res, 200, 'Vendor updated successfully', updated);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Vendor update failed');
  }
};

export const deleteVendor = async (req: any, res: Response) => {
  try {
    const vendor = await Vendor.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!vendor) {
      return sendError(res, 404, 'Vendor not found');
    }
    await vendor.deleteOne();
    return sendSuccess(res, 200, 'Vendor deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Vendor deletion failed');
  }
};
