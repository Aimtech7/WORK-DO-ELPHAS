import { PageTemplate } from '@/components/page-template';
import { Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface AuditFeed {
    data: { id: number; event: 'sign_in'; actor_id: number; occurred_at: string | null }[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export default function SecurityAudit({ events }: { events: AuditFeed }) {
    const { t } = useTranslation();

    return (
        <PageTemplate title={t('Security audit')} description={t('Review company sign-in activity.')} url="/security/audit">
            {events.data.length === 0 ? <p>{t('No sign-in events found.')}</p> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead><tr><th>{t('Event')}</th><th>{t('Account ID')}</th><th>{t('Time')}</th></tr></thead>
                        <tbody>
                            {events.data.map((event) => (
                                <tr key={event.id} className="border-t">
                                    <td className="py-2">{t('Sign-in')}</td>
                                    <td>{event.actor_id}</td>
                                    <td>{event.occurred_at ? new Date(event.occurred_at).toLocaleString() : t('Unavailable')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <nav aria-label={t('Audit pages')} className="mt-4 flex gap-4">
                {events.prev_page_url && <Link className="underline" href={events.prev_page_url}>{t('Previous')}</Link>}
                {events.next_page_url && <Link className="underline" href={events.next_page_url}>{t('Next')}</Link>}
            </nav>
        </PageTemplate>
    );
}
