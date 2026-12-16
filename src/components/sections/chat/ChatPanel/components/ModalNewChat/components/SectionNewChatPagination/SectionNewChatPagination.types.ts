export interface SectionNewChatPaginationProps {
  selected: string;
  perPage: string;
  range: string;
  previousLabel: string;
  nextLabel: string;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}
