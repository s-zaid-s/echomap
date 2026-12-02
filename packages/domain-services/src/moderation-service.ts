import {
  DomainError, err, ok,
  type IEventBus, type ModerationReport, type NoteId,
  type ReportId, type ReportReason, type Result, type UserId,
} from '@echomap/core';
import type { IClock, IIdGenerator, IModerationRepository, IVoiceNoteRepository } from '@echomap/ports';

export class ModerationService {
  public constructor(
    private readonly notes: IVoiceNoteRepository,
    private readonly reports: IModerationRepository,
    private readonly clock: IClock,
    private readonly ids: IIdGenerator,
    private readonly events: IEventBus,
    private readonly quarantineThreshold = 3
  ) {}

  public async reportVoiceNote(
    noteId: NoteId,
    reporterId: UserId,
    reason: ReportReason,
    details?: string
  ): Promise<Result<ModerationReport>> {
    const note = await this.notes.findById(noteId);
    if (!note) return err(new DomainError('NOT_FOUND', 'Voicenote not found.'));

    const existing = await this.reports.listByNote(noteId);
    if (existing.some((r) => r.reporterId === reporterId)) {
      return err(new DomainError('CONFLICT', 'You have already reported this voicenote.'));
    }

    const now = this.clock.now();
    const report: ModerationReport = {
      id: this.ids.nextId('rep') as ReportId,
      noteId,
      reporterId,
      reason,
      ...(details ? { details: details.trim() } : {}),
      createdAt: now,
    };

    await this.reports.save(report);
    this.events.publish({ type: 'VoiceNoteReported', reportId: report.id, noteId, reporterId, at: now });

    const totalReports = existing.length + 1;
    if (totalReports >= this.quarantineThreshold && note.status === 'ACTIVE') {
      await this.notes.save({ ...note, status: 'QUARANTINED' });
      this.events.publish({ type: 'VoiceNoteQuarantined', noteId, reportCount: totalReports, at: now });
    }

    return ok(report);
  }
}
