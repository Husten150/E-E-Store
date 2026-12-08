import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const products = [
 {name:"Little Explorer 2-Piece Outfit",category:"Clothing",price:12500,oldPrice:16500,image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85",stock:25,tag:"BESTSELLER",color:"#fce8df"},
 {name:"Everyday Mini Sneakers",category:"Shoes",price:18900,oldPrice:24000,image:"https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=700&q=85",stock:18,tag:"-21%",color:"#e7eef9"},
 {name:"Cuddly Bunny Soft Toy",category:"Toys",price:8500,image:"https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=700&q=85",stock:32,tag:"LOVED",color:"#f8edda"},
 {name:"Rainbow Day Out Dress",category:"Clothing",price:14900,oldPrice:19500,image:"https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85",stock:14,color:"#f7e6ec"},
 {name:"Colour Pop Building Blocks",category:"Toys",price:11200,image:"https://images.unsplash.com/photo-1599623560574-39d485900c95?auto=format&fit=crop&w=700&q=85",stock:20,tag:"NEW",color:"#e8f1e6"},
 {name:"Tiny Steps Everyday Sandals",category:"Shoes",price:9800,oldPrice:12500,image:"https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=700&q=85",stock:16,color:"#f5eadc"},
 {name:"My First Day School Backpack",category:"School",price:13500,image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85",stock:21,tag:"JUST IN",color:"#e8eafa"},
 {name:"Baby Comfort Gift Set",category:"Baby",price:16500,oldPrice:21000,image:"https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=85",stock:12,color:"#f8e9e4"}
];
async function main(){for(const p of products){const slug=p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"");await prisma.product.upsert({where:{slug},update:{},create:{...p,slug,description:"A lovely pick for little ones."}});}}
main().finally(()=>prisma.$disconnect());
