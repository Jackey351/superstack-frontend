const VaultListError = ({ error }: { error: React.ReactNode }) => {
  return (
    <div className="mt-24 flex h-full w-full flex-1 justify-center text-slate-500">
      {error}
    </div>
  );
};

export default VaultListError;
