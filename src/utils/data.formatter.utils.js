export const formatSuccess = (data = null, message = null) => {
  const response = {
    success: true
  };

  if (message) {
    response.message = message;
  }

  if (data !== null) {
    response.data = data;
  }

  return response;
};

export const formatError = (code, message) => {
  return {
    success: false,
    error: {
      code,
      message
    }
  };
};
