/* SPDX-License-Identifier: GPL-3.0-or-later */
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
#include <stdio.h>
#include <math.h>
#include <sys/stat.h>
#include "dwg.h"
#include "dwg_api.h"
#include <emscripten/emscripten.h>
#define API EMSCRIPTEN_KEEPALIVE
#define CAP_OBJECTS 800000u
#define CAP_POINTS 100000u
#define CAP_ADDED 2500u
#define CAP_JSON (24u*1024u*1024u)
static Dwg_Data doc;
static int active;
static uint64_t layer_handle;
static unsigned added,points;
static Dwg_Object_BLOCK_HEADER *model(void){Dwg_Object *o=dwg_model_space_object(&doc);return o&&o->tio.object?o->tio.object->tio.BLOCK_HEADER:NULL;}
static int safe_num(double v){return isfinite(v)&&fabs(v)<1e12;}
static int indexed(unsigned rgb){const Dwg_RGB_Palette *p=dwg_rgb_palette();int best=1,delta=0x7fffffff;for(int i=1;i<256;i++){int r=(int)((rgb>>16)&255)-p[i].r,g=(int)((rgb>>8)&255)-p[i].g,b=(int)(rgb&255)-p[i].b;int d=r*r+g*g+b*b;if(d<delta){delta=d;best=i;}}return best;}
API int arch_open(const char *path){if(active)return -100;memset(&doc,0,sizeof(doc));int rc=dwg_read_file(path,&doc);active=1;layer_handle=0;added=points=0;if(doc.header.version!=R_2000)return -101;
 /* Research only: preserve opaque same-version raw class tails, but do not
  * allow other decoder errors, missing handles or unknown classes without
  * captured bit data. Full raw-bit comparison remains mandatory in JS. */
 if(rc==DWG_ERR_UNHANDLEDCLASS){
  unsigned opaque=0;
  for(unsigned i=0;i<doc.num_objects;i++){
   Dwg_Object *o=&doc.object[i];if(!o->handle.value||!o->type||(o->num_unknown_bits&&o->num_unknown_rest))return -rc;
   if(o->fixedtype==DWG_TYPE_UNKNOWN_OBJ||o->fixedtype==DWG_TYPE_UNKNOWN_ENT){
    if(!o->unknown_bits||!o->num_unknown_bits||o->num_unknown_rest)return -rc;
    opaque++;
   }
  }
  if(!opaque)return -rc;
 }else if(rc)return -rc;if(doc.num_objects>CAP_OBJECTS||!model())return -102;return (int)doc.num_objects;}
API int arch_diagnose(void){
 if(!active)return -103;
 unsigned unknown=0,missing=0;fprintf(stderr,"records=%u\n",doc.num_objects);
 for(unsigned i=0;i<doc.num_objects;i++){
  Dwg_Object *o=&doc.object[i];if(!o->handle.value)missing++;
  if(o->fixedtype==DWG_TYPE_UNKNOWN_OBJ||o->fixedtype==DWG_TYPE_UNKNOWN_ENT){unknown++;if(unknown<=40)fprintf(stderr,"opaque class=%s bits=%u rest=%u\n",o->klass&&o->klass->dxfname?o->klass->dxfname:"UNKNOWN",o->num_unknown_bits,o->num_unknown_rest);}
 }
 fprintf(stderr,"opaque=%u missing_handles=%u\n",unknown,missing);return (int)unknown;
}
API int arch_snapshot(const char *path){if(!active)return -103;doc.opts|=DWG_OPTS_MINIMAL;int rc=dwg_write_json(path,&doc);doc.opts&=~DWG_OPTS_MINIMAL;if(rc)return -rc;struct stat st;if(stat(path,&st)||st.st_size<=0||st.st_size>CAP_JSON)return -104;return (int)st.st_size;}
/* Research-only streaming snapshot: the host registers a bounded file device. */
API int arch_snapshot_stream(void){if(!active)return -103;doc.opts|=DWG_OPTS_MINIMAL;int rc=dwg_write_json("/dev/arch-snapshot",&doc);doc.opts&=~DWG_OPTS_MINIMAL;return rc?-rc:0;}
API int arch_begin(const char *name){if(!active||layer_handle||!name||strlen(name)>31||dwg_find_tablehandle(&doc,name,"LAYER"))return -105;BITCODE_H zero=dwg_find_tablehandle(&doc,"0","LAYER"),lt=dwg_find_tablehandle(&doc,"Continuous","LTYPE");if(!zero||!lt)return -106;Dwg_Object *z=dwg_ref_object(&doc,zero);if(!z||z->fixedtype!=DWG_TYPE_LAYER)return -106;Dwg_Object_LAYER *old=z->tio.object->tio.LAYER;uint64_t plot=old->plotstyle?old->plotstyle->absolute_ref:0,linetype=lt->absolute_ref;if(!plot||!linetype)return -106;Dwg_Object_LAYER *l=dwg_add_LAYER(&doc,name);if(!l)return -107;int err=0;Dwg_Object *lo=dwg_obj_generic_to_object(l,&err);if(err||!lo)return -107;layer_handle=lo->handle.value;l->ltype=dwg_add_handleref(&doc,5,linetype,NULL);l->plotstyle=dwg_add_handleref(&doc,5,plot,NULL);l->color.index=1;return 0;}
/* Explicit model-space chain links for every newly created markup. The
 * upstream append helper may compress adjacent links or leave a reverse
 * link null; force the new chain to be fully traversable in both directions. */
static uint64_t last_model_handle(Dwg_Object_BLOCK_HEADER *m){return m&&m->last_entity?m->last_entity->absolute_ref:0;}
static int link_markup(void *entity,uint64_t previous){
 int err=0;Dwg_Object *o=dwg_obj_generic_to_object(entity,&err);
 if(err||!o||o->supertype!=DWG_SUPERTYPE_ENTITY||!o->tio.entity)return 0;
 Dwg_Object_Entity *e=o->tio.entity;
 e->nolinks=0;e->entmode=2;e->invisible=0;
 e->prev_entity=dwg_add_handleref(&doc,4,previous,o);
 e->next_entity=dwg_add_handleref(&doc,4,0,o);
 if(!e->prev_entity||!e->next_entity)return 0;
 if(previous){BITCODE_H ref=dwg_add_handleref(&doc,4,previous,NULL);Dwg_Object *p=dwg_ref_object(&doc,ref);
  if(!p||p->supertype!=DWG_SUPERTYPE_ENTITY||!p->tio.entity)return 0;
  p->tio.entity->nolinks=0;p->tio.entity->next_entity=dwg_add_handleref(&doc,4,o->handle.value,p);
  if(!p->tio.entity->next_entity)return 0;
 }
 return 1;
}
API int arch_path(const double *xy,int n,unsigned rgb){if(!active||!layer_handle||!xy||n<2||n>8192||added>=CAP_ADDED||points+(unsigned)n>CAP_POINTS)return -108;for(int i=0;i<n*2;i++)if(!safe_num(xy[i]))return -109;Dwg_Object_BLOCK_HEADER *m=model();if(!m)return -106;uint64_t prev=last_model_handle(m);Dwg_Entity_LWPOLYLINE *e=dwg_add_LWPOLYLINE(m,n,(const dwg_point_2d*)xy);if(!e||!link_markup(e,prev))return -110;e->parent->layer=dwg_add_handleref(&doc,5,layer_handle,NULL);int color=indexed(rgb);e->parent->color.index=color;added++;points+=n;return color;}
API int arch_path_widths(const double *xy,const double *w,int n,unsigned rgb){
 if(!w||n<2||n>8192)return -108;
 for(int i=0;i<n;i++)if(!safe_num(w[i])||w[i]<=0)return -109;
 int color=arch_path(xy,n,rgb);if(color<0)return color;
 Dwg_Object_BLOCK_HEADER *m=model();if(!m)return -106;
 Dwg_Object *o=dwg_ref_object(&doc,m->last_entity);
 if(!o||o->fixedtype!=DWG_TYPE_LWPOLYLINE)return -110;
 Dwg_Entity_LWPOLYLINE *e=o->tio.entity->tio.LWPOLYLINE;
 if(!e||e->num_points!=(unsigned)n||e->num_widths||e->widths)return -110;
 e->widths=calloc((size_t)n,sizeof(*e->widths));if(!e->widths)return -110;
 e->num_widths=(unsigned)n;e->flag|=32;
 for(int i=0;i<n;i++){e->widths[i].start=w[i];e->widths[i].end=w[i+1<n?i+1:i];}
 return color;
}
API int arch_text(const char *text,double x,double y,double h,double angle,int center,double ax,double ay,unsigned rgb){if(!active||!layer_handle||!text||!strlen(text)||strlen(text)>255||added>=CAP_ADDED||!safe_num(x)||!safe_num(y)||!safe_num(h)||h<=0||!safe_num(angle)||!safe_num(ax)||!safe_num(ay))return -111;Dwg_Object_BLOCK_HEADER *m=model();if(!m)return -106;dwg_point_3d p={x,y,0};uint64_t prev=last_model_handle(m);Dwg_Entity_TEXT *e=dwg_add_TEXT(m,text,&p,h);if(!e||!link_markup(e,prev))return -112;e->parent->layer=dwg_add_handleref(&doc,5,layer_handle,NULL);int color=indexed(rgb);e->parent->color.index=color;e->rotation=angle;e->width_factor=1.0;if(center){e->horiz_alignment=1;e->alignment_pt.x=ax;e->alignment_pt.y=ay;}added++;return color;}
API int arch_write(const char *path){if(!active||!layer_handle||!added)return -113;int rc=dwg_write_file(path,&doc);return rc?-rc:0;}
API void arch_close(void){if(active)dwg_free(&doc);memset(&doc,0,sizeof(doc));active=0;}
