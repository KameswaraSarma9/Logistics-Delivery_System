export const CardSkeleton = () => (
  <div className="card space-y-3">
    <div className="skeleton h-4 w-1/3" />
    <div className="skeleton h-3 w-full" />
    <div className="skeleton h-3 w-2/3" />
  </div>
);

export const TableRowSkeleton = ({ columns = 5 }: { columns?: number }) => (
  <tr>
    {Array.from({ length: columns }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="skeleton h-4 w-full" />
      </td>
    ))}
  </tr>
);

export const StatCardSkeleton = () => (
  <div className="card">
    <div className="skeleton h-3 w-1/2 mb-3" />
    <div className="skeleton h-7 w-1/3" />
  </div>
);
