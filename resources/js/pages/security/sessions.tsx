import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

interface Session {
    key: string;
    last_active_at: number;
    current: boolean;
}

export default function SecuritySessions({ sessions, alerts }: { sessions: Session[]; alerts: string[] }) {
    const { t } = useTranslation();
    const form = useForm({});

    return (
        <PageTemplate title={t('Security sessions')} description={t('Review devices signed in to your account.')} url="/security/sessions">
            <div className="grid gap-4">
                <Card>
                    <CardHeader><CardTitle>{t('Active sessions')}</CardTitle></CardHeader>
                    <CardContent className="space-y-4">
                        {sessions.length === 0 && <p>{t('No stored sessions found.')}</p>}
                        <ul className="space-y-2">
                            {sessions.map((session) => (
                                <li key={session.key}>
                                    {new Date(session.last_active_at * 1000).toLocaleString()}
                                    {session.current && <span className="ml-2 text-muted-foreground">{t('This device')}</span>}
                                </li>
                            ))}
                        </ul>
                        <Button
                            variant="destructive"
                            disabled={form.processing || !sessions.some((session) => !session.current)}
                            onClick={() => form.delete(route('security.sessions.destroy'))}
                        >
                            {t('Sign out other devices')}
                        </Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>{t('Security alerts')}</CardTitle></CardHeader>
                    <CardContent>
                        {alerts.length === 0
                            ? <p>{t('No session revocations recorded.')}</p>
                            : <ul className="space-y-2">{alerts.map((alert, index) => (
                                <li key={`${alert}-${index}`}>{t('Session revoked')} · {alert}</li>
                            ))}</ul>}
                    </CardContent>
                </Card>
            </div>
        </PageTemplate>
    );
}
