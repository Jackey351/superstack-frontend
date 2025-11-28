export default function Onboarding({ hostedURL }: { hostedURL: string }) {
  return (
    <div className="h-[80vh] w-full">
      <iframe src={hostedURL} width="100%" height="100%"></iframe>
    </div>
  );
}
