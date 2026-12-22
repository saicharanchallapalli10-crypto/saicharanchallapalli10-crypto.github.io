import records from '../../public/project-data'

function dates(range:string){
  const [start,end]=range.split(' - ')
  return {start:Date.parse(start),end:end==='Present'?Infinity:Date.parse(end)}
}

export const projects = records.map(record => ({
  ...record,
  previewImage:record.previewImage.replace(/^\.\//,'/'),
  href:'/projects/'+record.slug
})).sort((a,b)=>{
  const first=dates(a.dateRange),second=dates(b.dateRange)
  return second.end-first.end || second.start-first.start
})
export type Project = (typeof projects)[number]
export const getProject = (slug:string) => projects.find(project=>project.slug===slug)

