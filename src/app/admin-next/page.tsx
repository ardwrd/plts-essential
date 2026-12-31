import type {Metadata} from 'next';
import AdminWorkspace from '@/components/admin-next/workspace';
import './admin-base.css';
import './admin-react.css';
export const metadata:Metadata={title:'PLTS Essential — Administration (React review)',robots:{index:false,follow:false}};
export default function AdminNextPage(){const base=process.env.NEXT_PUBLIC_SITE_BASE_PATH||"";return <>{["pos-flow","admin-detail","catalog-detail","customer-detail","business-detail","shared-detail"].map(name=><link key={name} rel="stylesheet" href={base+"/admin/"+name+".css"}/>)}<AdminWorkspace/></>}
