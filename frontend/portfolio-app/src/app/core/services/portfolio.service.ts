import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { CERTIFICATES, FEATURES, HEPHERION_LABS, PROFILE, PROJECTS, SKILLS } from '../data/portfolio.data';
import { Certificate, Feature, ManagedProject, Profile, Project, SkillCategory } from '../models/portfolio.models';

/** Serves static portfolio content bundled with the app (no backend required). */
@Injectable({ providedIn: 'root' })
export class PortfolioService {
  getProfile(): Observable<Profile> {
    return of(PROFILE);
  }

  getProjects(): Observable<Project[]> {
    return of(PROJECTS);
  }

  getHepherionLabsProjects(): Observable<ManagedProject[]> {
    return of(HEPHERION_LABS);
  }

  getSkills(): Observable<SkillCategory[]> {
    return of(SKILLS);
  }

  getCertificates(): Observable<Certificate[]> {
    return of(CERTIFICATES);
  }

  getFeatures(): Observable<Feature[]> {
    return of(FEATURES);
  }
}
