import { useState, type FC } from 'react';
import { Button, Page, Text, Box, Card, WixDesignSystemProvider } from '@wix/design-system';
import '@wix/design-system/styles.global.css';
import { httpClient } from '@wix/essentials';
import { dashboard } from '@wix/dashboard';

function getAppInstance(): string {
  return new URLSearchParams(window.location.search).get('instance') ?? '';
}

const DashboardPage: FC = () => {
  const [loading, setLoading] = useState(false);

  const handleInsertEvent = async () => {
    setLoading(true);
    const instance = getAppInstance();
    console.log('[Dashboard] Button clicked — instance present:', Boolean(instance));

    try {
      const baseApiUrl = new URL(import.meta.url).origin;
      const url = `${baseApiUrl}/api/events`;
      console.log('[Dashboard] Calling:', url);

      const res = await httpClient.fetchWithAuth(url, {
        method: 'POST',
        body: JSON.stringify({
          title: 'Sample Event',
          eventType: 'manual_trigger',
          instance,
        }),
      });

      const data = await res.json();
      console.log('[Dashboard] Response status:', res.status);
      console.log('[Dashboard] Response body:', JSON.stringify(data, null, 2));

      if (data.success) {
        dashboard.showToast({
          message: 'Event record saved successfully!',
          type: 'success',
        });
      } else {
        throw new Error(data.error ?? 'Unknown backend error');
      }
    } catch (error) {
      console.error('[Dashboard] Failed to insert event:', error);
      dashboard.showToast({
        message: 'Failed to save event record.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <WixDesignSystemProvider features={{ newColorsBranding: true }}>
      <Page>
        <Page.Header
          title="App Events"
          subtitle="Manage your app events collection"
        />
        <Page.Content>
          <Card>
            <Card.Header title="Insert Event" />
            <Card.Content>
              <Box direction="vertical" gap="SP4">
                <Text>
                  Click the button below to save a hardcoded event record into
                  the App Events collection.
                </Text>
                <Box>
                  <Button onClick={handleInsertEvent} disabled={loading}>
                    {loading ? 'Saving...' : 'Save Event Record'}
                  </Button>
                </Box>
              </Box>
            </Card.Content>
          </Card>
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default DashboardPage;
