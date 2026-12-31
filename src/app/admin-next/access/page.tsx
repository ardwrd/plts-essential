import type {Metadata} from 'next';
import AccessPreview from '@/components/admin-next/access-preview';
import './access.css';
export const metadata:Metadata={title:'PLTS Essential — Access UI preview',robots:{index:false,follow:false}};
export default function AccessPage(){return <AccessPreview/>}
