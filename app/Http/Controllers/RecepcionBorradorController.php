<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class RecepcionBorradorController extends Controller {
 private function query(Request $r) { return DB::table('recepciones_bienes_servicios')->where('user_id', $r->user()->id); }
 public function index(Request $r) { return view('compras.recepciones-borradores', ['recepciones'=>$this->query($r)->orderByDesc('updated_at')->get()]); }
 public function store(Request $r) {
  $v=$r->validate(['titulo'=>'required|string|max:150']);
  $id=DB::table('recepciones_bienes_servicios')->insertGetId(['user_id'=>$r->user()->id,'titulo'=>$v['titulo'],'estado'=>'borrador','created_at'=>now(),'updated_at'=>now()]);
  return redirect()->route('compras.recepciones.editor',$id);
 }
 public function editor(Request $r, int $id) {
  $row=$this->query($r)->where('id',$id)->first(); abort_unless($row,404);
  $prefix='savia_u'.$r->user()->id.'_r'.$id.'_';
  $scope=fn($s)=>str_replace(['prz_higiene_1422492_5','PRZ_HIGIENE_1422492_5','prz_recepcion_'],[$prefix.'prz_higiene_1422492_5',$prefix.'PRZ_HIGIENE_1422492_5',$prefix.'prz_recepcion_'],$s);
  $html=file_get_contents(resource_path('compras/recepcion-bienes-servicios/index.html'));
  $html=$scope($html);
  $html=preg_replace_callback('/(data: ")([A-Za-z0-9+\/=]+)(")/',fn($m)=>$m[1].base64_encode($scope(base64_decode($m[2]))).$m[3],$html);
  $config=['prefix'=>$prefix,'revision'=>(int)$row->revision,'datos'=>json_decode($row->datos??'{}',true),'url'=>route('compras.recepciones.guardar',$id),'list'=>route('compras.recepciones.borradores'),'csrf'=>csrf_token()];
  $script='<script>window.SAVIA_RECEPCION='.json_encode($config,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_THROW_ON_ERROR).';</script><script src="'.e(asset('js/recepcion-borradores.js')).'"></script>';
  $html=preg_replace_callback('/<head>/i',fn()=>'<head>'.$script,$html,1);
  return response($html)->header('Content-Type','text/html; charset=UTF-8')->header('Cache-Control','no-store, private');
 }
 public function guardar(Request $r,int $id) {
  $v=json_decode($r->getContent(),true);
  abort_unless(is_array($v)&&isset($v['revision'],$v['datos'])&&is_int($v['revision'])&&$v['revision']>=0&&is_array($v['datos']),422);
  $prefix='savia_u'.$r->user()->id.'_r'.$id.'_';
  foreach($v['datos'] as $k=>$value) abort_unless(is_string($k)&&str_starts_with($k,$prefix)&&is_string($value),422);
  $json=json_encode((object)$v['datos'],JSON_THROW_ON_ERROR);
  abort_if(strlen($json)>2*1024*1024,413,'Borrador demasiado grande');
  $q=$this->query($r)->where('id',$id); abort_unless((clone $q)->exists(),404);
  $ok=$q->where('revision',$v['revision'])->where('estado','borrador')->update(['datos'=>$json,'revision'=>$v['revision']+1,'updated_at'=>now()]);
  abort_unless($ok,409,'El borrador cambió en otra ventana');
  return response()->json(['revision'=>$v['revision']+1]);
 }
}
