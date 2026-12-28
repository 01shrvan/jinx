import { cn } from "@/lib/utils";

type IconProps = React.ComponentProps<"svg">;

function Icon({ className, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden={props["aria-label"] ? undefined : true}
      role={props["aria-label"] ? "img" : undefined}
      className={cn("size-[1.15em] shrink-0", className)}
      {...props}
    />
  );
}

export function LensIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 1.500a8.500 8.500 0 1 0 4.900 15.450l5.300 5.550 2.500-2.400-5.400-5.500A8.500 8.500 0 0 0 10 1.500Zm0 2.600a5.900 5.900 0 1 1 0 11.800 5.900 5.900 0 0 1 0-11.800Z" />
      <path d="M10 5.300c2 2.900 2 6.500 0 9.400-2-2.900-2-6.500 0-9.400Z" />
    </Icon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9.700 2.500 4.900-.6-.9 8.300 8.300-.9-.4 4.800-7.900-.4.7 8-4.800.4.500-8.300-8.200.7.300-4.900 7.900.6Z" />
    </Icon>
  );
}

export function MoreIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m3.300 8.500 3.800-.8-1.500 8.600-3.900.3ZM10.700 8.500l3.800-.8-1.500 8.600-3.900.3ZM18.100 8.500l3.800-.8-1.500 8.600-3.900.3Z" />
    </Icon>
  );
}

export function KeyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.900 4.400a7.500 7.500 0 1 0 7.100 9.900l1.900-.1.300 3.900 2.700-.2-.2-3.900 1-.1.200 3.200 2.300-.2-.4-6.300-7.900.4a7.500 7.500 0 0 0-7-6.600Zm-.1 3.900c1.800 2.500 1.800 4.900 0 7.300-1.700-2.400-1.700-4.800 0-7.300Z" />
    </Icon>
  );
}

export function EyeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M1 8.600C7.500 4.600 17.600 5.400 23 14.200 15.600 20.600 4 19 1 8.600Zm11.700-1.100c-2.300 3.300-2.200 7.200.1 10.300 2.100-3.200 2-7.200-.1-10.300Z" />
    </Icon>
  );
}

export function ClosedEyeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M1.700 7.300C6 13.300 16 15 22.300 11.300l.6 2.500c-1 .7-2 1.200-3 1.600l1.700 3.400-2.300 1-1.600-3.600c-1.300.3-2.600.4-3.800.4l-.3 4-2.500-.2.300-4.100c-1.400-.2-2.800-.7-4-1.300l-2.300 3.200-2-1.500 2.200-3.100C3.500 12.200 1.700 10.400.500 8.500Z" />
    </Icon>
  );
}

export function CollarBellIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 .8a3.600 3.600 0 0 0-3.500 4.400 8.900 8.900 0 1 0 7 0A3.600 3.600 0 0 0 12 .8Zm0 2.200c.8 0 1.400.6 1.400 1.400H10.600c0-.8.6-1.400 1.400-1.400ZM5.400 11.700h13.200l.2 2H5.200Zm6.600 3.900a1.700 1.700 0 0 1 1.100 3l.5 3-1.600.2-1.600-.2.500-3a1.700 1.700 0 0 1 1.100-3Z" />
    </Icon>
  );
}

export function PawIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12.300 11c3.900-.2 7.400 4.100 7 7.700-.4 3.500-3.900 3.800-7 2.900-3.300.9-7 .8-7.500-2.600C4.300 15.300 8.200 11.200 12.300 11ZM8.300 1.900c1.900-.3 3.300 1.600 3.200 4.100-.1 2.300-1.200 3.700-2.700 3.700-1.700 0-3-1.600-3.100-3.900-.1-2.100 1-3.700 2.600-3.900ZM15.900 2.100c1.600.2 2.700 1.900 2.500 4-.2 2.200-1.500 3.700-3.100 3.600-1.600-.1-2.600-1.700-2.500-3.900.1-2.300 1.400-4 3.100-3.700ZM2.900 8.300c1.500-.4 3 .9 3.300 2.800.3 1.800-.4 3.200-1.700 3.400-1.400.3-2.900-1-3.300-2.800-.4-1.700.3-3.100 1.700-3.400ZM21.400 8.500c1.300.4 1.800 1.900 1.300 3.500-.5 1.800-2 2.900-3.300 2.500-1.300-.4-1.800-1.900-1.300-3.600.5-1.700 1.900-2.800 3.300-2.400Z" />
    </Icon>
  );
}

export function SidebarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m2.200 4.300 19.700-.7.300 16.700-20.300-.3Zm7.900 2.200.1 11.300 9.500.1-.2-11.700Z" />
    </Icon>
  );
}

export function PanelIcon(props: IconProps) {
  return <SidebarIcon {...props} transform="scale(-1 1)" />;
}

export function UnfoldIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m12.200 2.200 6.200 7-2.300 1.500-4-4.600-4.300 4.500-2.100-1.700ZM5.700 14.900l2.200-1.600 4.100 4.600 4.200-4.500 2.100 1.700-6.500 6.800Z" />
    </Icon>
  );
}

export function AgainIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M22 1.800v8.600l-8.200-.7 2.700-2.700A6.900 6.900 0 1 0 19 13.700l3.200.8A10.200 10.200 0 1 1 18.900 4.700Z" />
    </Icon>
  );
}

export function BinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.200 7.400 4 .8 8.600 4h6.800L20 .8l.8 6.600ZM4.600 9.200h14.800L18 22.800H6Zm4 2.800.5 8h1.900l-.3-8Zm4.700 0-.3 8h1.900l.5-8Z" />
    </Icon>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m13 2.200 10 8.600-9.600 8.500-.2-4.700C8 14.400 4.200 16.400 1.200 21.800 1 13 5.500 7.400 13.200 7Z" />
    </Icon>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m7.600 8 1.800-2.600L12 8h6l2.700-2.600L22.600 8v14.800H7.600Z" />
      <path d="M1.400 1.200h13.800v3h-2.500v-.6H3.900v10.800h1.700v2.500H1.400Z" />
    </Icon>
  );
}

export function TickIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m1.500 13.200 4-3.500 4.400 5.700C12.700 9.800 17 5 22.800 1.800 18 7.700 14.200 14.600 11.800 22.600H9.500Z" />
    </Icon>
  );
}

export function CrossIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m1.800 4.800 3.500-3 6.900 7.400 6.500-7.700 3.400 3.300-7.400 7 7.300 7.200-3.200 3.300-6.700-7.600-7 7.500-3.200-3.400 7.500-7Z" />
    </Icon>
  );
}

export function ArrowIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m1.500 9.700 11.700.5-3.700-6.700 5-.3 8.300 8.900-8.700 8.700-4.800-.4 4.100-6.600-11.700.4Z" />
    </Icon>
  );
}

export function OutsideIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m7.300 2.600 14.200-.3-.2 14.300-3.700.3-.3-7.400L5 21.600l-2.700-2.700L14.500 6.700l-7.300-.3Z" />
    </Icon>
  );
}

export function CatFlapIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2 1.500h12.200v21H2Zm3.300 18.700h5.600v-5.400a2.800 2.800 0 0 0-5.600 0Z" />
      <path d="m15.800 10.200 2.700.1-1.700-3.200 2.600-.1 4 5-4.200 5-2.500-.2 1.800-3.100-2.700.1Z" />
    </Icon>
  );
}

export function YarnIcon({ className, ...props }: IconProps) {
  return (
    <Icon className={cn("animate-spin", className)} {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="2.300">
        <circle cx="12" cy="12" r="9.600" />
        <path d="M3.200 8.300c6.400-.6 12 3.300 14 11.200M7.800 3.600c6.400.6 11.400 4.500 13.600 9.700M2.700 14c4 .2 7 2.500 8.200 7.200" />
      </g>
    </Icon>
  );
}
