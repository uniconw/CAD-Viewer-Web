/* SPDX-License-Identifier: GPL-3.0-or-later
   Research prototype; never run on the only copy of a production drawing. */
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <unistd.h>
#include "dwg.h"
#include "dwg_api.h"
int main(int argc,char**argv){
  if(argc!=3||access(argv[2],F_OK)==0)return 2;
  Dwg_Data dwg={0};int rc=dwg_read_file(argv[1],&dwg);if(rc>=DWG_ERR_CRITICAL){fprintf(stderr,"read failed %d\n",rc);return 3;}
  size_t before=dwg.num_objects;printf("version %d objects before %zu\n",dwg.header.version,before);fflush(stdout);
  Dwg_Object_LAYER *layer=dwg_add_LAYER(&dwg,"ARCH-NOTE-VERIFY");if(!layer)return 4;
  int err=0;Dwg_Object *lo=dwg_obj_generic_to_object(layer,&err);if(!lo||err)return 5;
  const BITCODE_HV lh=lo->handle.value;layer->color.index=1;
  Dwg_Object_BLOCK_HEADER *block=dwg_model_space_object(&dwg)->tio.object->tio.BLOCK_HEADER;
  dwg_point_2d pos[4]={{918293,918294},{918295,918297},{918301,918304},{918309,918310}};
  Dwg_Entity_LWPOLYLINE *poly=dwg_add_LWPOLYLINE(block,4,pos);if(!poly)return 6;
  poly->parent->layer=dwg_add_handleref(&dwg,5,lh,NULL);poly->parent->color.index=1;
  dwg_point_3d p={918300,918300,0};Dwg_Entity_TEXT *t=dwg_add_TEXT(block,"ARCH_NOTE_TEST_1234 - 한글검토",&p,2.5);if(!t)return 7;
  t->parent->layer=dwg_add_handleref(&dwg,5,lh,NULL);t->parent->color.index=1;
  printf("objects after %u layer %llu\n",dwg.num_objects,(unsigned long long)lh);fflush(stdout);
  rc=dwg_write_file(argv[2],&dwg);printf("write status %d\n",rc);fflush(stdout);dwg_free(&dwg);return rc>=DWG_ERR_CRITICAL?8:0;
}
