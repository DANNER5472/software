// 📁 src/pages/ReportsPage.jsx

import React, { useMemo, useState } from 'react';
import { 
  FileText, Download, Calendar, TrendingUp, Video, Users, 
  Clock, Star, BarChart3, PieChart, Activity, Award,
  Filter, ArrowUp, ArrowDown, Package
} from 'lucide-react';
import { useEvents } from '../context/EventContext';
import { useVideos } from '../context/VideoContext';
import { useUsers } from '../context/UserContext';

const ReportsPage = () => {
  const { events } = useEvents();
  const { videos } = useVideos();
  const { users } = useUsers();
  
  const [filterPeriod, setFilterPeriod] = useState('all'); // all, month, week

  // =====================================================
  // ESTADÍSTICAS GENERALES
  // =====================================================
  const stats = useMemo(() => {
    const totalProjects = events.length;
    const completedProjects = events.filter(e => e.status === 'completado').length;
    const pendingProjects = events.filter(e => e.status === 'pendiente').length;
    const inProgressProjects = events.filter(e => e.status === 'en_edicion').length;
    
    const totalVideos = videos.length;
    const sentVideos = videos.filter(v => v.status === 'enviado').length;
    const editedVideos = videos.filter(v => v.status === 'editado').length;
    
    const totalUsers = users.length;
    const cameramen = users.filter(u => u.role === 'camarografo').length;
    const editors = users.filter(u => u.role === 'editor').length;
    const clients = users.filter(u => u.role === 'cliente').length;
    
    // Calificaciones
    const ratedProjects = events.filter(e => e.rating > 0);
    const avgRating = ratedProjects.length > 0
      ? (ratedProjects.reduce((sum, e) => sum + e.rating, 0) / ratedProjects.length).toFixed(1)
      : 0;
    
    // Proyectos con comentarios
    const projectsWithFeedback = events.filter(e => e.feedback && e.feedback.trim() !== '').length;
    
    // Tasa de completados
    const completionRate = totalProjects > 0 
      ? Math.round((completedProjects / totalProjects) * 100) 
      : 0;
    
    // Videos por proyecto
    const videosPerProject = totalProjects > 0 
      ? (totalVideos / totalProjects).toFixed(1) 
      : 0;

    return {
      totalProjects,
      completedProjects,
      pendingProjects,
      inProgressProjects,
      totalVideos,
      sentVideos,
      editedVideos,
      totalUsers,
      cameramen,
      editors,
      clients,
      avgRating,
      projectsWithFeedback,
      completionRate,
      videosPerProject,
      ratedProjects: ratedProjects.length
    };
  }, [events, videos, users]);

  // =====================================================
  // PROYECTOS POR TIPO
  // =====================================================
  const projectsByType = useMemo(() => {
    const types = {};
    events.forEach(event => {
      types[event.type] = (types[event.type] || 0) + 1;
    });
    return Object.entries(types).map(([name, value]) => ({ name, value }));
  }, [events]);

  // =====================================================
  // PROYECTOS POR MES
  // =====================================================
  const projectsByMonth = useMemo(() => {
    const months = {};
    events.forEach(event => {
      const month = new Date(event.date).toLocaleDateString('es-ES', { month: 'short', year: 'numeric' });
      months[month] = (months[month] || 0) + 1;
    });
    return Object.entries(months).map(([name, value]) => ({ name, value }));
  }, [events]);

  // =====================================================
  // TOP CLIENTES
  // =====================================================
  const topClients = useMemo(() => {
    const clientStats = {};
    events.forEach(event => {
      if (event.client) {
        clientStats[event.client] = (clientStats[event.client] || 0) + 1;
      }
    });
    return Object.entries(clientStats)
      .map(([name, projects]) => ({ name, projects }))
      .sort((a, b) => b.projects - a.projects)
      .slice(0, 5);
  }, [events]);

  // =====================================================
  // RENDIMIENTO DEL EQUIPO
  // =====================================================
  const teamPerformance = useMemo(() => {
    const performance = {
      cameramen: {},
      editors: {}
    };

    events.forEach(event => {
      if (event.cameraman) {
        if (!performance.cameramen[event.cameraman]) {
          performance.cameramen[event.cameraman] = { total: 0, completed: 0 };
        }
        performance.cameramen[event.cameraman].total++;
        if (event.status === 'completado') {
          performance.cameramen[event.cameraman].completed++;
        }
      }

      if (event.editor) {
        if (!performance.editors[event.editor]) {
          performance.editors[event.editor] = { total: 0, completed: 0 };
        }
        performance.editors[event.editor].total++;
        if (event.status === 'completado') {
          performance.editors[event.editor].completed++;
        }
      }
    });

    return performance;
  }, [events]);

  // =====================================================
  // FUNCIÓN DE EXPORTACIÓN
  // =====================================================
  const handleExportCSV = () => {
    const csvContent = [
      ['Métrica', 'Valor'],
      ['Total Proyectos', stats.totalProjects],
      ['Completados', stats.completedProjects],
      ['En Proceso', stats.inProgressProjects],
      ['Pendientes', stats.pendingProjects],
      ['Tasa de Completados', `${stats.completionRate}%`],
      ['Total Videos', stats.totalVideos],
      ['Calificación Promedio', stats.avgRating],
      ['Proyectos Calificados', stats.ratedProjects],
      ['Total Usuarios', stats.totalUsers]
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6 p-6 animate-fade-in">
      {/* Header con botón de exportar */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <BarChart3 size={36} className="text-purple-600" />
              Reportes y Análisis
            </h2>
            <p className="text-gray-600 mt-1">Estadísticas completas del sistema</p>
          </div>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition shadow-lg font-medium"
          >
            <Download size={20} />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Tarjetas de estadísticas principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Proyectos */}
        <div className="stat-card stat-card-blue">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium uppercase tracking-wide">Total Proyectos</p>
              <p className="text-5xl font-bold mt-2">{stats.totalProjects}</p>
              <p className="text-blue-100 text-xs mt-1">
                {stats.pendingProjects} pendientes
              </p>
            </div>
            <Calendar size={48} className="text-blue-200 opacity-80" />
          </div>
        </div>

        {/* Completados */}
        <div className="stat-card stat-card-green">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium uppercase tracking-wide">Completados</p>
              <p className="text-5xl font-bold mt-2">{stats.completedProjects}</p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp size={14} className="text-green-200" />
                <p className="text-green-100 text-xs">{stats.completionRate}% tasa de éxito</p>
              </div>
            </div>
            <Award size={48} className="text-green-200 opacity-80" />
          </div>
        </div>

        {/* Total Videos */}
        <div className="stat-card stat-card-purple">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium uppercase tracking-wide">Total Videos</p>
              <p className="text-5xl font-bold mt-2">{stats.totalVideos}</p>
              <p className="text-purple-100 text-xs mt-1">
                {stats.editedVideos} editados
              </p>
            </div>
            <Video size={48} className="text-purple-200 opacity-80" />
          </div>
        </div>

        {/* Calificación Promedio */}
        <div className="stat-card stat-card-orange">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium uppercase tracking-wide">Calificación</p>
              <div className="flex items-center gap-2 mt-2">
                <p className="text-5xl font-bold">{stats.avgRating}</p>
                <Star className="text-yellow-300 fill-yellow-300" size={28} />
              </div>
              <p className="text-orange-100 text-xs mt-1">
                {stats.ratedProjects} proyectos calificados
              </p>
            </div>
            <Star size={48} className="text-orange-200 opacity-80" />
          </div>
        </div>
      </div>

      {/* Fila de métricas adicionales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* En Proceso */}
        <div className="bg-white rounded-xl shadow-md p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">En Proceso</p>
              <p className="text-4xl font-bold text-yellow-600 mt-2">{stats.inProgressProjects}</p>
            </div>
            <Clock className="text-yellow-600" size={40} />
          </div>
        </div>

        {/* Usuarios */}
        <div className="bg-white rounded-xl shadow-md p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Total Usuarios</p>
              <p className="text-4xl font-bold text-indigo-600 mt-2">{stats.totalUsers}</p>
              <p className="text-gray-500 text-xs mt-1">
                {stats.clients} clientes
              </p>
            </div>
            <Users className="text-indigo-600" size={40} />
          </div>
        </div>

        {/* Con Feedback */}
        <div className="bg-white rounded-xl shadow-md p-6 hover-lift">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium uppercase">Con Feedback</p>
              <p className="text-4xl font-bold text-pink-600 mt-2">{stats.projectsWithFeedback}</p>
            </div>
            <FileText className="text-pink-600" size={40} />
          </div>
        </div>
      </div>

      {/* Resumen General Mejorado */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Activity size={24} className="text-purple-600" />
          Métricas Clave
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg border border-green-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-200 rounded-lg">
                <TrendingUp className="text-green-700" size={20} />
              </div>
              <span className="font-medium text-gray-700">Tasa de Completados</span>
            </div>
            <span className="text-2xl font-bold text-green-700">{stats.completionRate}%</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-200 rounded-lg">
                <Video className="text-blue-700" size={20} />
              </div>
              <span className="font-medium text-gray-700">Videos por Proyecto</span>
            </div>
            <span className="text-2xl font-bold text-blue-700">{stats.videosPerProject}</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg border border-purple-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-200 rounded-lg">
                <Users className="text-purple-700" size={20} />
              </div>
              <span className="font-medium text-gray-700">Equipo Activo</span>
            </div>
            <span className="text-2xl font-bold text-purple-700">{stats.cameramen + stats.editors}</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg border border-orange-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-200 rounded-lg">
                <Star className="text-orange-700" size={20} />
              </div>
              <span className="font-medium text-gray-700">Satisfacción Cliente</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-2xl font-bold text-orange-700">{stats.avgRating}</span>
              <Star className="text-orange-500 fill-orange-500" size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* Proyectos por Tipo */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <PieChart size={24} className="text-purple-600" />
          Distribución por Tipo de Proyecto
        </h3>
        <div className="space-y-3">
          {projectsByType.map((type, index) => {
            const colors = [
              'from-blue-500 to-blue-600',
              'from-green-500 to-green-600',
              'from-purple-500 to-purple-600',
              'from-orange-500 to-orange-600'
            ];
            const percentage = stats.totalProjects > 0 
              ? Math.round((type.value / stats.totalProjects) * 100) 
              : 0;
            
            return (
              <div key={type.name} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700 capitalize">{type.name}</span>
                  <span className="text-sm font-bold text-gray-600">{type.value} proyectos ({percentage}%)</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full bg-gradient-to-r ${colors[index % colors.length]} transition-all duration-500 shadow-lg`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 5 Clientes */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Award size={24} className="text-purple-600" />
          Top 5 Clientes Más Activos
        </h3>
        <div className="space-y-3">
          {topClients.map((client, index) => (
            <div key={client.name} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-white ${
                index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                index === 2 ? 'bg-gradient-to-r from-orange-400 to-orange-500' :
                'bg-gradient-to-r from-blue-400 to-blue-500'
              }`}>
                {index + 1}
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800">{client.name}</p>
                <p className="text-sm text-gray-600">{client.projects} proyecto{client.projects > 1 ? 's' : ''}</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-purple-600">{client.projects}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rendimiento del Equipo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Camarógrafos */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Video size={24} className="text-blue-600" />
            Rendimiento Camarógrafos
          </h3>
          <div className="space-y-3">
            {Object.entries(teamPerformance.cameramen).map(([name, data]) => (
              <div key={name} className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-gray-800">{name}</span>
                  <span className="text-sm font-semibold text-blue-600">
                    {data.total} proyecto{data.total > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                      style={{ width: `${data.total > 0 ? (data.completed / data.total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-600">
                    {data.completed}/{data.total}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Editores */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileText size={24} className="text-green-600" />
            Rendimiento Editores
          </h3>
          <div className="space-y-3">
            {Object.entries(teamPerformance.editors).map(([name, data]) => (
              <div key={name} className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-gray-800">{name}</span>
                  <span className="text-sm font-semibold text-green-600">
                    {data.total} proyecto{data.total > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"
                      style={{ width: `${data.total > 0 ? (data.completed / data.total) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-600">
                    {data.completed}/{data.total}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;