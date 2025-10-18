import React from 'react';
import { BarChart3, TrendingUp, Users, Video, Clock, FileText, Download } from 'lucide-react';
import { useEvents } from '../../context/EventContext';
import { useClients } from '../../context/ClientContext';
import { useUsers } from '../../context/UserContext';

const Reports = () => {
  const { events, getStatistics } = useEvents();
  const { clients } = useClients();
  const { users } = useUsers();

  const stats = getStatistics();

  // Calcular estadísticas adicionales
  const cameramen = users.filter(u => u.role === 'camarografo');
  const editors = users.filter(u => u.role === 'editor');

  // Eventos por camarógrafo
  const eventsByCameraman = cameramen.map(cam => ({
    name: cam.fullName,
    count: events.filter(e => e.cameraman === cam.fullName).length
  }));

  // Eventos por editor
  const eventsByEditor = editors.map(ed => ({
    name: ed.fullName,
    count: events.filter(e => e.editor === ed.fullName).length
  }));

  // Eventos por tipo
  const eventsByType = {
    boda: events.filter(e => e.type === 'boda').length,
    corporativo: events.filter(e => e.type === 'corporativo').length,
    evento: events.filter(e => e.type === 'evento').length,
    reunion: events.filter(e => e.type === 'reunion').length,
    grabacion: events.filter(e => e.type === 'grabacion').length,
  };

  // Top clientes
  const clientEvents = clients.map(client => ({
    name: client.name,
    count: events.filter(e => e.client === client.name).length
  })).sort((a, b) => b.count - a.count).slice(0, 5);

  // Tasa de conversión
  const completionRate = stats.total > 0 
    ? ((stats.entregados / stats.total) * 100).toFixed(1) 
    : 0;

  // Función para exportar reportes
  const handleExportReport = () => {
    const reportData = {
      fecha: new Date().toLocaleDateString('es-ES'),
      estadisticas: stats,
      eventosPorCamarografo: eventsByCameraman,
      eventosPorEditor: eventsByEditor,
      eventosPorTipo: eventsByType,
      topClientes: clientEvents
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reporte-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Reportes y Estadísticas</h2>
          <p className="text-gray-600 mt-1">Análisis completo del sistema</p>
        </div>
        <button
          onClick={handleExportReport}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-md"
        >
          <Download size={18} />
          Exportar Reporte
        </button>
      </div>

      {/* Métricas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Proyectos</p>
              <p className="text-4xl font-bold mt-2">{stats.total}</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-full">
              <Video size={32} />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Proyectos Entregados</p>
              <p className="text-4xl font-bold mt-2">{stats.entregados}</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-full">
              <FileText size={32} />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Clientes</p>
              <p className="text-4xl font-bold mt-2">{clients.length}</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-full">
              <Users size={32} />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Minutos Totales</p>
              <p className="text-4xl font-bold mt-2">{stats.totalMinutos}</p>
            </div>
            <div className="p-3 bg-white bg-opacity-20 rounded-full">
              <Clock size={32} />
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos y estadísticas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Estados de Proyectos */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="text-blue-600" size={24} />
            Estados de Proyectos
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-700">Pendientes</span>
              <div className="flex items-center gap-3">
                <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gray-500 rounded-full transition-all duration-500"
                    style={{ width: `${(stats.pendientes / stats.total) * 100}%` }}
                  ></div>
                </div>
                <span className="font-bold text-gray-800 w-8 text-right">{stats.pendientes}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-700">Grabando</span>
              <div className="flex items-center gap-3">
                <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${(stats.grabando / stats.total) * 100}%` }}
                  ></div>
                </div>
                <span className="font-bold text-gray-800 w-8 text-right">{stats.grabando}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-700">En Edición</span>
              <div className="flex items-center gap-3">
                <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-500 rounded-full transition-all duration-500"
                    style={{ width: `${(stats.enEdicion / stats.total) * 100}%` }}
                  ></div>
                </div>
                <span className="font-bold text-gray-800 w-8 text-right">{stats.enEdicion}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-700">Listo</span>
              <div className="flex items-center gap-3">
                <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-green-500 rounded-full transition-all duration-500"
                    style={{ width: `${(stats.listos / stats.total) * 100}%` }}
                  ></div>
                </div>
                <span className="font-bold text-gray-800 w-8 text-right">{stats.listos}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-700">Entregado</span>
              <div className="flex items-center gap-3">
                <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${(stats.entregados / stats.total) * 100}%` }}
                  ></div>
                </div>
                <span className="font-bold text-gray-800 w-8 text-right">{stats.entregados}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center justify-between">
              <span className="text-green-800 font-medium">Tasa de Completación</span>
              <span className="text-2xl font-bold text-green-600">{completionRate}%</span>
            </div>
          </div>
        </div>

        {/* Eventos por Tipo */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="text-purple-600" size={24} />
            Eventos por Tipo
          </h3>
          <div className="space-y-4">
            {Object.entries(eventsByType).map(([type, count]) => (
              <div key={type} className="flex items-center justify-between">
                <span className="text-gray-700 capitalize">{type}</span>
                <div className="flex items-center gap-3">
                  <div className="w-48 h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-purple-500 rounded-full transition-all duration-500"
                      style={{ width: `${(count / stats.total) * 100}%` }}
                    ></div>
                  </div>
                  <span className="font-bold text-gray-800 w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Clientes y Equipo */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Clientes */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Top 5 Clientes</h3>
          <div className="space-y-3">
            {clientEvents.map((client, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-bold text-sm">
                    {index + 1}
                  </span>
                  <span className="font-medium text-gray-800">{client.name}</span>
                </div>
                <span className="text-sm font-bold text-gray-600">{client.count} proyectos</span>
              </div>
            ))}
          </div>
        </div>

        {/* Camarógrafos */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Productividad Camarógrafos</h3>
          <div className="space-y-3">
            {eventsByCameraman.map((cam, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-800">{cam.name}</span>
                <span className="text-sm font-bold text-blue-600">{cam.count} proyectos</span>
              </div>
            ))}
          </div>
        </div>

        {/* Editores */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Productividad Editores</h3>
          <div className="space-y-3">
            {eventsByEditor.map((ed, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-800">{ed.name}</span>
                <span className="text-sm font-bold text-green-600">{ed.count} proyectos</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Resumen mensual */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Resumen General</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-blue-600 font-medium mb-1">Proyectos Activos</p>
            <p className="text-3xl font-bold text-blue-700">{stats.proyectosActivos}</p>
            <p className="text-xs text-blue-600 mt-1">En grabación o edición</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-600 font-medium mb-1">Horas de Grabación</p>
            <p className="text-3xl font-bold text-green-700">{(stats.totalMinutos / 60).toFixed(1)}</p>
            <p className="text-xs text-green-600 mt-1">Total acumulado</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-sm text-purple-600 font-medium mb-1">Promedio por Proyecto</p>
            <p className="text-3xl font-bold text-purple-700">
              {stats.total > 0 ? (stats.totalMinutos / stats.total).toFixed(0) : 0}
            </p>
            <p className="text-xs text-purple-600 mt-1">Minutos de grabación</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;