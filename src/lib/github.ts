import type { Project } from '../data/projects'

const githubRepositoryPattern = /^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/

export function isVerifiedProject(project: Project): boolean {
  return githubRepositoryPattern.test(project.github) && project.name.length > 0
}

export function getVerifiedProjects(projects: Project[]): Project[] {
  return projects.filter(isVerifiedProject)
}
