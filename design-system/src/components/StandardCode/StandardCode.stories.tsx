import type { Meta, StoryObj } from '@storybook/react-vite';
import { StandardCode } from './StandardCode';

const meta = {
  title: 'Components/StandardCode',
  component: StandardCode,
  args: { code: 'NY-7.EE.4a' },
} satisfies Meta<typeof StandardCode>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { relation: 'secondary' } };
export const WithOriginalCode: Story = { args: { code: 'NY-7.EE.4a', originalCode: 'CCSS.Math.Content.7.EE.B.4a' } };
export const Former: Story = { args: { code: '7.SP.1', former: true } };
export const FormerSecondary: Story = { args: { code: '6.SP.4', former: true, relation: 'secondary' } };
export const ItemId: Story = { args: { code: '124070017_3' } };
