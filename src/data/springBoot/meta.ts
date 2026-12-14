import type { SpringBootChapterId, SpringBootTrackId } from '../../types/springBoot';

export interface SpringBootTrackMeta {
  id: SpringBootTrackId;
  order: number;
  label: string;
  subtitle: string;
  chapterRange: string;
}

export const SPRING_BOOT_TRACKS: SpringBootTrackMeta[] = [
  {
    id: 'foundations',
    order: 1,
    label: 'Foundations & Core Web',
    subtitle: 'First Boot app, HTTP/CRUD boundaries, IoC/DI, auto-configuration, and MVC',
    chapterRange: 'Chapters 1–4',
  },
  {
    id: 'core-web',
    order: 2,
    label: 'Concurrency, Data & Product API',
    subtitle: 'Async/SSE/Preconditions, Spring Data JPA/Flyway, Transactions/AOP, and CRUD build',
    chapterRange: 'Chapters 5–8',
  },
  {
    id: 'data-tx',
    order: 3,
    label: 'Annotations, ORM & Servers',
    subtitle: 'Complete annotations catalog, Hibernate internals, DB locking, and Tomcat/Jetty',
    chapterRange: 'Chapters 9–12',
  },
  {
    id: 'security-test',
    order: 4,
    label: 'Security, Builds & Testing',
    subtitle: 'Filter chains, JWT & OAuth2, Maven/Gradle packaging, REST/OpenAPI, and testing slices',
    chapterRange: 'Chapters 13–16',
  },
  {
    id: 'production',
    order: 5,
    label: 'Deployment, Resilience & Production',
    subtitle: 'Fat JARs, Actuator, RestClient, Outbox/Inbox, @Retryable, Virtual Threads & TLS',
    chapterRange: 'Chapters 17–20',
  },
];

export const TRACK_LABEL_MAP: Record<SpringBootTrackId, string> = {
  foundations: 'Foundations & Core Web',
  'core-web': 'Concurrency, Data & Product API',
  'data-tx': 'Annotations, ORM & Servers',
  'security-test': 'Security, Builds & Testing',
  production: 'Deployment, Resilience & Production',
};

export interface SpringBootChapterSummary {
  id: SpringBootChapterId;
  order: number;
  track: SpringBootTrackId;
  title: string;
  shortTitle: string;
  estimatedMinutes: number;
  subtopics: string[];
}
