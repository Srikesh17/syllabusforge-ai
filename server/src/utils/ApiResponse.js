export class ApiResponse {
  static success(res, data = null, statusCode = 200, message = null) {
    const payload = { success: true };
    if (data !== null) {
      payload.data = data;
    }
    if (message) {
      payload.message = message;
    }
    return res.status(statusCode).json(payload);
  }

  static created(res, data = null, message = null) {
    return ApiResponse.success(res, data, 201, message);
  }

  static error(res, statusCode, code, message, details = null) {
    const payload = {
      success: false,
      error: {
        code,
        message
      }
    };
    if (details) {
      payload.error.details = details;
    }
    return res.status(statusCode).json(payload);
  }
}
