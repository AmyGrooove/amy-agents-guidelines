import { Injectable } from '@nestjs/common';

@Injectable()
export class ReportsService {
  private readonly names = ['March', 'February', 'January'];

  list(): string[] {
    return [...this.names];
  }

  recent(limit: number): string[] {
    return this.names.slice(0, limit);
  }
}
