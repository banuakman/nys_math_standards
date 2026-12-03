import type { Meta, StoryObj } from '@storybook/react-vite';
import { SearchField } from './SearchField';

const meta = {
  title: 'Components/SearchField',
  component: SearchField,
  args: { label: 'Search standards' },
} satisfies Meta<typeof SearchField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithPlaceholder: Story = { args: { placeholder: '7.EE.4' } };
export const WithDescription: Story = { args: { description: 'Search by code, such as 7.EE.4, or by words in the standard.' } };
export const WithValue: Story = { args: { defaultValue: 'NY-7.EE.4a' } };
export const HiddenLabel: Story = { args: { labelVisibility: 'hidden', placeholder: 'Search standards' } };
export const Error: Story = { args: { defaultValue: '7.XX', error: 'No standard has the code 7.XX.' } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'NY-7.EE.4a' } };
