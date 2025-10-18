// 📁 src/utils/apiHandler.js - NUEVO ARCHIVO

export const handleApiResponse = async (response) => {
  if (!response.ok) {
    // Si es error 401 (no autorizado), entonces sí desloguear
    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Sesión expirada');
    }
    
    // Para otros errores, solo mostrar el error SIN desloguear
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.message || 'Error en la operación');
  }
  
  return response.json();
};

export const apiCall = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    return await handleApiResponse(response);
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};