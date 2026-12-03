import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button';
import { EmptyState } from './EmptyState';

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  args: { title: 'No released questions on this standard yet' },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TitleOnly: Story = {};
export const WithDescription: Story = {
  args: { description: 'Questions appear here once a released test measures this standard.' },
};
export const WithAction: Story = {
  args: {
    title: 'No questions match these filters',
    description: 'Try fewer years or turn on secondary matches.',
    action: <Button>Clear filters</Button>,
  },
};
export const HeadingLevel2: Story = { args: { headingLevel: 2 } };
export const HeadingLevel3: Story = { args: { headingLevel: 3 } };
