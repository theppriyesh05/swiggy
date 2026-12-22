export const samples=[
["Domino's Pizza","pizza","JOP Square Mall · Pizza","dominos-pizza-jop-square-mall-rohtak-rest298334",[["Classic Veg Burger Pizza",119],["Premium Veg Burger Pizza",151]]],
["Burger Wala","burger","Arya Nagar · Burgers & rolls","burger-wala-arya-nagar-rohtak-city-rest713020",[["Cheese garlic bread",180],["Malai paneer roll with butter naan",260],["2 aloo tikki burgers, 2 lemonades & white forest",730]]],
["Baithak Bakers","curry","Mansarover · North Indian","baithak-bakers-mansarover-calony-rohtak-city-rest1014079",[["Tandoori chaap",210],["Achari chaap",210],["Afghani paneer tikka",238]]],
["Spicy Variation","pasta","Rohtak City · Rolls & noodles","spicy-variation-rohtak-city-rest1114331",[["Veg noodles",99],["Masala chaap roll",180],["Cold coffee",85],["Lemon shikanji",35]]]
].map(([name,img,info,slug,items])=>({name,image:img+'.jpg',info,url:'https://www.swiggy.com/city/rohtak/'+slug,items:items.map(([name,price],index)=>({name,price,index}))}))
