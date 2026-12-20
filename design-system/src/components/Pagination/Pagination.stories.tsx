import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pagination } from './Pagination';

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  args: {
    page: 1,
    pageCount: 5,
    getHref: (page: number) => `?page=${page}`,
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Page 1: Previous is shown but is not a link. */
export const FirstPage: Story = {};

/** A middle page: every page is a link except the current one's state. */
export const MiddlePage: Story = { args: { page: 3 } };

/** The last page: Next is shown but is not a link. */
export const LastPage: Story = { args: { page: 5 } };

/** Many pages: the first, last and the current page's neighbours, with gaps. */
export const ManyPages: Story = { args: { page: 10, pageCount: 20 } };

/** Near the start of many pages: one gap, before the last page. */
export const ManyPagesNearStart: Story = { args: { page: 2, pageCount: 20 } };

/** A named landmark, for a view with more than one nav. */
export const NamedLandmark: Story = {
  args: { page: 2, pageCount: 3, label: 'Pages of released questions' },
};

/** One page: nothing is rendered. */
export const SinglePage: Story = { args: { page: 1, pageCount: 1 } };
