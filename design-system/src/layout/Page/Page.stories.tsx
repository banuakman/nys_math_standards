import type { Meta, StoryObj } from '@storybook/react-vite';
import { DemoBox } from '../Demo';
import { Page } from './Page';

const meta = {
  title: 'Layout/Page',
  component: Page,
  parameters: { layout: 'fullscreen' },
  args: {
    as: 'div',
    children: [<DemoBox key="1">Page header</DemoBox>, <DemoBox key="2">Main content</DemoBox>],
  },
} satisfies Meta<typeof Page>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AsMain: Story = { args: { as: 'main' } };
