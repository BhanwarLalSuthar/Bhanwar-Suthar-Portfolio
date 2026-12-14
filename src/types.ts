export type Project = { id: string; title: string; description: string; stack: string[]; repo_url: string; demo_url: string; featured: boolean; position: number; };
export type ProjectInput = Omit<Project, 'id'>;
export type Enquiry = { id: string; name: string; email: string; message: string; created_at: string };
