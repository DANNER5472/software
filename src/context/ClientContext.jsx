// 📁 src/context/ClientContext.jsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const ClientContext = createContext(null);

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([]);

  // Cargar clientes al iniciar
  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await api.get('/clients');
      setClients(response.data);
    } catch (error) {
      console.error('Error al cargar clientes:', error);
    }
  };

  const addClient = async (client) => {
    try {
      const response = await api.post('/clients', client);
      setClients([...clients, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error al agregar cliente:', error);
      throw error;
    }
  };

  const updateClient = async (id, updatedData) => {
    try {
      await api.put(`/clients/${id}`, updatedData);
      setClients(clients.map(client => 
        client.id === id ? { ...client, ...updatedData } : client
      ));
    } catch (error) {
      console.error('Error al actualizar cliente:', error);
      throw error;
    }
  };

  const deleteClient = async (id) => {
    try {
      await api.delete(`/clients/${id}`);
      setClients(clients.filter(client => client.id !== id));
    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      throw error;
    }
  };

  const getClientById = (id) => {
    return clients.find(client => client.id === id);
  };

  const getClientByName = (name) => {
    return clients.find(client => 
      client.name.toLowerCase() === name.toLowerCase()
    );
  };

  const searchClients = (searchTerm) => {
    return clients.filter(client => 
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.company.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const value = {
    clients,
    addClient,
    updateClient,
    deleteClient,
    getClientById,
    getClientByName,
    searchClients,
    refreshClients: fetchClients
  };

  return (
    <ClientContext.Provider value={value}>
      {children}
    </ClientContext.Provider>
  );
};

export const useClients = () => {
  const context = useContext(ClientContext);
  if (!context) {
    throw new Error('useClients debe usarse dentro de ClientProvider');
  }
  return context;
};