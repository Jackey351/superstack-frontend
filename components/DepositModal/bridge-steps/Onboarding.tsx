import LoadingIcon from '@/public/wallet/loading.svg';

export default function Onboarding({ hostedURL }: { hostedURL: string }) {
  return (
    <div className="relative h-[80vh] w-full">
      <div className="absolute top-0 right-0 bottom-0 left-0 -z-1 flex items-center justify-center">
        {/* <Loader2 className="text-blue size-12 animate-spin" /> */}
        <LoadingIcon className="size-[90px] animate-spin" />
      </div>
      <iframe
        allow="camera;"
        src={`${hostedURL.replace('/verify', '/widget')}&${new URLSearchParams({ 'iframe-origin': window.location.origin }).toString()}`}
        width="100%"
        height="100%"
        sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-modals allow-top-navigation-by-user-activation"
      ></iframe>
    </div>
  );
}
