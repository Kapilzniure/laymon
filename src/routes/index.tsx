import {createFileRoute} from '@tanstack/react-router';
import {Storefront} from '@/components/store/Storefront';
import {campaignImage} from '@/data/mockStore';
export const Route=createFileRoute('/')({
 head:()=>({meta:[{title:'LAYMON® — Made in Nepal. Your New Uniform.'},{name:'description',content:'Explore LAYMON Drop 04. Embroidered heavyweight hoodies, relaxed tees and sweatpants. A homegrown streetwear studio, made in Nepal.'},{property:'og:title',content:'LAYMON® — The Boxy Chapter'},{property:'og:description',content:'Heavyweight comfort. Uncompromising shape. Discover the LAYMON streetwear studio.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'},{property:'og:image',content:campaignImage},{name:'twitter:image',content:campaignImage}]}),
 component:Storefront,
});
