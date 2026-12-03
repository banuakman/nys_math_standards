import type { Meta, StoryObj } from '@storybook/react-vite';
import { spaceGapNames } from '../../../generated/tokens';
import { DemoBox } from '../Demo';
import { Stack } from './Stack';

const meta = {
  title: 'Layout/Stack',
  component: Stack,
  argTypes: { gap: { control: 'select', options: spaceGapNames } },
  args: {
    children: [<DemoBox key="1">Filters</DemoBox>, <DemoBox key="2">Results</DemoBox>, <DemoBox key="3">Footer note</DemoBox>],
  },
} satisfies Meta<typeof Stack>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SectionGap: Story = { args: { gap: 'xl' } };
export const AlignStart: Story = { args: { align: 'start' } };
