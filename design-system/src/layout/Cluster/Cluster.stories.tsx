import type { Meta, StoryObj } from '@storybook/react-vite';
import { spaceGapNames } from '../../../generated/tokens';
import { Tag } from '../../components/Tag/Tag';
import { Cluster } from './Cluster';

const meta = {
  title: 'Layout/Cluster',
  component: Cluster,
  argTypes: { gap: { control: 'select', options: spaceGapNames } },
  args: {
    children: ['Multiple choice', 'Constructed response', 'Calculator', 'Session 1', 'Released', 'Repeat'].map((t) => (
      <Tag key={t}>{t}</Tag>
    )),
  },
} satisfies Meta<typeof Cluster>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SpaceBetween: Story = { args: { justify: 'space-between' } };
export const WideGap: Story = { args: { gap: 'lg' } };
