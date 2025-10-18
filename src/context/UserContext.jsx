import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar usuarios desde el backend al iniciar
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
    } finally {
      setLoading(false);
    }
  };

  const addUser = async (user) => {
    try {
      const response = await api.post('/users', user);
      setUsers([...users, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error al crear usuario:', error);
      throw error;
    }
  };

  const updateUser = async (id, updatedData) => {
    try {
      await api.put(`/users/${id}`, updatedData);
      setUsers(users.map(user => 
        user.id === id ? { ...user, ...updatedData } : user
      ));
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      throw error;
    }
  };

  const deleteUser = async (id) => {
    try {
      await api.delete(`/users/${id}`);
      setUsers(users.filter(user => user.id !== id));
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      throw error;
    }
  };

  const getUserById = (id) => {
    return users.find(user => user.id === id);
  };

  const getUserByUsername = (username) => {
    return users.find(user => user.username === username);
  };

  const value = {
    users,
    loading,
    addUser,
    updateUser,
    deleteUser,
    getUserById,
    getUserByUsername,
    refreshUsers: fetchUsers
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUsers debe usarse dentro de UserProvider');
  }
  return context;
};