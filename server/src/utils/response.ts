export const sendSuccess = <T>(res: any, statusCode: number, message: string, data?: T) => {
  return res.status(statusCode).json({ success: true, message, data });
};

export const sendError = (res: any, statusCode: number, message: string) => {
  return res.status(statusCode).json({ success: false, message });
};
