class Response {
  constructor(res) {
    this.res = res;
  }

  success(data, message = 'Success', statusCode = 200) {
    return this.res.status(statusCode).json({
      success: true,
      message,
      data
    });
  }

  error(message = 'Error', statusCode = 400, errors = null) {
    return this.res.status(statusCode).json({
      success: false,
      message,
      ...(errors && { errors })
    });
  }

  paginated(data, pagination, message = 'Success', statusCode = 200) {
    return this.res.status(statusCode).json({
      success: true,
      message,
      data,
      pagination
    });
  }
}

module.exports = Response;


