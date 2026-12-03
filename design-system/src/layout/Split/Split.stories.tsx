import type { Meta, StoryObj } from '@storybook/react-vite';
import { DemoBox } from '../Demo';
import { Split } from './Split';

const meta = {
  title: 'Layout/Split',
  component: Split,
  args: { side: <DemoBox>Filter panel</DemoBox>, main: <DemoBox>Results table</DemoBox> },
} satisfies Meta<typeof Split>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SideStart: Story = {};
export const SideEnd: Story = { args: { sidePosition: 'end' } };
