import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getProjects } from '../lib/api';

interface Project {
  id: string;
  name: string;
  slug: string;
  role: string;
}

interface ProjectContextType {
  projects: Project[];
  currentProject: Project | null;
  setCurrentProjectId: (id: string) => void;
  isLoading: boolean;
  refreshProjects: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(
    () => localStorage.getItem('causely_project_id')
  );

  const { data: projects = [], isLoading, refetch } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: getProjects,
    staleTime: 60_000,
  });

  useEffect(() => {
    if (projects.length > 0) {
      if (!currentProjectId || !projects.find((p) => p.id === currentProjectId)) {
        const defaultProject = projects[0].id;
        setCurrentProjectId(defaultProject);
        localStorage.setItem('causely_project_id', defaultProject);
      }
    }
  }, [projects, currentProjectId]);

  const handleSetCurrentProjectId = useCallback(
    (id: string) => {
      if (id === currentProjectId) return;
      setCurrentProjectId(id);
      localStorage.setItem('causely_project_id', id);
      queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] !== 'projects' && query.queryKey[0] !== 'settings',
      });
    },
    [currentProjectId, queryClient]
  );

  const refreshProjects = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const currentProject = useMemo(
    () => projects.find((p) => p.id === currentProjectId) || null,
    [projects, currentProjectId]
  );

  const value = useMemo(
    () => ({
      projects,
      currentProject,
      setCurrentProjectId: handleSetCurrentProjectId,
      isLoading,
      refreshProjects,
    }),
    [projects, currentProject, handleSetCurrentProjectId, isLoading, refreshProjects]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
