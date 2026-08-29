import { Response } from 'express';
import Payment from '../models/Payment';
import { sendSuccess, sendError } from '../utils/response';

export const getPaymentsByProject = async (req: any, res: Response) => {
  try {
    const payments = await Payment.find({ project: req.params.projectId, createdBy: req.user._id }).sort({ paymentDate: -1 });
    return sendSuccess(res, 200, 'Payments retrieved', payments);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Failed to fetch payments');
  }
};

export const createPayment = async (req: any, res: Response) => {
  try {
    const payment = await Payment.create({
      ...req.body,
      project: req.params.projectId,
      createdBy: req.user._id,
    });
    return sendSuccess(res, 201, 'Payment recorded successfully', payment);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Payment creation failed');
  }
};

export const updatePayment = async (req: any, res: Response) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!payment) {
      return sendError(res, 404, 'Payment not found');
    }
    const updated = await Payment.findByIdAndUpdate(payment._id, req.body, { new: true });
    return sendSuccess(res, 200, 'Payment updated successfully', updated);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Payment update failed');
  }
};

export const deletePayment = async (req: any, res: Response) => {
  try {
    const payment = await Payment.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!payment) {
      return sendError(res, 404, 'Payment not found');
    }
    await payment.deleteOne();
    return sendSuccess(res, 200, 'Payment deleted successfully', null);
  } catch (error: any) {
    return sendError(res, 500, error.message || 'Payment deletion failed');
  }
};
