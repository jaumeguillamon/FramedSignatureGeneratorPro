#feature-id    Utilities > Multiline Framed Signature
#feature-info  Multiline signature with header, transparency, styles, alignment, continuous zoom, logo overlay, templates, and instance support.
#include <pjsr/Sizer.jsh>
#include <pjsr/FrameStyle.jsh>
#include <pjsr/TextAlign.jsh>
#include <pjsr/StdButton.jsh>
#include <pjsr/StdIcon.jsh>
#include <pjsr/Color.jsh>
#include <pjsr/ColorComboBox.jsh>
#include <pjsr/FontFamily.jsh>
#include <pjsr/DataType.jsh>
#include <pjsr/NumericControl.jsh>
var SCRIPT_TITULO  = "Framed Signature Generator Pro";
var SCRIPT_VERSION = "v1.0";
var SCRIPT_AUTOR   = "This script was developed by <b>Jaume Guillam\u00F3n.</b> Colaborators: <b>Ra\u00FAl Hussein.</b>";
var SCRIPT_INFO_1  = "Anti-aliased signature and overlay logo embedding with alpha channel, system fonts, and reusable templates.";
var SCRIPT_INFO_11 = "<b>Workflow:</b> Fill in the text lines with the necessary information.";
var SCRIPT_INFO_2  = "Import an image to place within the view. Simply drag and drop.";
var SCRIPT_INFO_3  = "Export your signature, you can retrieve it later. <br><b>*</b>  For non-linear data only.";
var PREF = "FirmaObjetoProV40/";
function rStr( k, d )
{
   var v = Settings.read( PREF + k, DataType_String );
   return Settings.lastReadOK ? v : d;
}
function rInt( k, d )
{
   var v = Settings.read( PREF + k, DataType_Int32 );
   return Settings.lastReadOK ? v : d;
}
function rBol( k, d )
{
   var v = Settings.read( PREF + k, DataType_Boolean );
   return Settings.lastReadOK ? v : d;
}
function rU32( k, d )
{
   var v = Settings.read( PREF + k, DataType_UInt32 );
   return Settings.lastReadOK ? v : d;
}
function joinPath( base, sub )
{
   if ( !base || base.length == 0 )
      return sub || "";
   var clean = base.replace( /[\\\/]+$/, "" );
   if ( !sub || sub.length == 0 )
      return clean;
   var cleanSub = sub.replace( /^[\\\/]+/, "" );
   return clean + "/" + cleanSub;
}
function getDialogFilePath( dlg )
{
   if ( dlg.filePath !== undefined && dlg.filePath != null && dlg.filePath.length > 0 )
      return dlg.filePath;
   return dlg.fileName;
}
var UI_FONT_PT   = 8;
var BTN_PAD_CSS  = "QPushButton { font-size: 8pt; padding: 3px 8px; }";
var BTN_ZOOM_CSS = "QPushButton { font-size: 8pt; padding: 3px 6px; }";
function resolverFamiliaUI( ctrl )
{
   try
   {
      if ( ctrl != null && ctrl.font != null && ctrl.font.family && ctrl.font.family.length > 0 )
         return ctrl.font.family;
   }
   catch ( e ) {}
   return "Helvetica";
}
function aplicarFuenteUI( ctrl, pt, bold, italic )
{
   if ( ctrl == null )
      return;
   try
   {
      var fam = resolverFamiliaUI( ctrl );
      var tam = ( pt !== undefined && pt > 0 ) ? pt : UI_FONT_PT;
      ctrl.font = crearFuente( fam, tam, !!bold, !!italic );
   }
   catch ( e ) {}
}
function lbl( p, t, alignRight )
{
   var l = new Label( p );
   l.text = t;
   l.textAlignment = ( alignRight ? TextAlign_Right : TextAlign_Left ) | TextAlign_VertCenter;
   aplicarFuenteUI( l, UI_FONT_PT, false, false );
   return l;
}
function aplicarFuentePequenaBoton( b, bold )
{
   aplicarFuenteUI( b, UI_FONT_PT, !!bold, false );
}
function makePaddedBtn( parent, text, iconRes, minW )
{
   var b = new PushButton( parent );
   b.text = text;
   if ( iconRes !== undefined && iconRes != null )
      b.icon = parent.scaledResource( iconRes );
   aplicarFuenteUI( b, UI_FONT_PT, false, false );
   b.styleSheet = BTN_PAD_CSS;
   b.adjustToContents();
   var txtW = b.font.width( text ) + ( ( iconRes !== undefined && iconRes != null ) ? 22 : 0 ) + 20;
   var targetW = Math.max( b.width + 6, txtW );
   if ( minW !== undefined && minW > targetW )
      targetW = minW;
   b.setMinWidth( targetW );
   return b;
}
function calcColorComboWidth( cb, minW )
{
   var txt = cb.itemText( cb.currentItem );
   if ( !txt || txt.length == 0 )
      txt = "MediumAquamarine";
   var w = cb.font.width( txt ) + 54;
   return Math.max( minW || 92, w );
}
function obtenerFuentesSO()
{
   var raw = Font.families();
   var lista = new Array();
   if ( raw && raw.length > 0 )
   {
      for ( var i = 0; i < raw.length; ++i )
      {
         var nom = raw[i].trim();
         if ( nom.length > 0 && lista.indexOf( nom ) == -1 )
            lista.push( nom );
      }
      lista.sort( function( a, b ) { return a.toLowerCase().localeCompare( b.toLowerCase() ); } );
   }
   if ( lista.length == 0 )
   {
      lista.push( "Helvetica" );
      lista.push( "Times" );
      lista.push( "Courier" );
   }
   return lista;
}
function crearFuente( fam, tam, neg, cur )
{
   var f = new Font( fam, tam );
   f.bold = neg;
   f.italic = cur;
   return f;
}
function WinFontDialog( fuentes, famActual, tamActual, negActual, curActual )
{
   this.__base__ = Dialog;
   this.__base__();
   aplicarFuenteUI( this, UI_FONT_PT, false, false );
   var self = this;
   this.selFam = famActual;
   this.selTam = tamActual;
   this.selNeg = negActual;
   this.selCur = curActual;
   this.edFiltro = new Edit( this );
   aplicarFuenteUI( this.edFiltro, UI_FONT_PT, false, false );
   this.edFiltro.toolTip = "Type to filter system fonts...";
   this.edFiltro.onTextUpdated = function( txt ) { self.poblarFuentes( txt ); };
   this.lstFam = new TreeBox( this );
   aplicarFuenteUI( this.lstFam, UI_FONT_PT, false, false );
   this.lstFam.headerVisible = false;
   this.lstFam.rootDecoration = false;
   this.lstFam.setMinSize( 230, 170 );
   this.poblarFuentes = function( filtro )
   {
      self.lstFam.clear();
      var fLow = filtro ? filtro.trim().toLowerCase() : "";
      var nodoSel = null;
      for ( var i = 0; i < fuentes.length; ++i )
      {
         if ( fLow.length == 0 || fuentes[i].toLowerCase().indexOf( fLow ) != -1 )
         {
            var node = new TreeBoxNode( self.lstFam );
            node.setText( 0, fuentes[i] );
            if ( fuentes[i] == self.selFam )
               nodoSel = node;
         }
      }
      if ( nodoSel != null )
         self.lstFam.currentNode = nodoSel;
      else if ( self.lstFam.numberOfChildren > 0 )
      {
         self.lstFam.currentNode = self.lstFam.child( 0 );
         self.selFam = self.lstFam.child( 0 ).text( 0 );
      }
   };
   this.lstFam.onCurrentNodeUpdated = function( node )
   {
      if ( node != null )
      {
         self.selFam = node.text( 0 );
         self.muestra.repaint();
      }
   };
   this.lstEst = new TreeBox( this );
   aplicarFuenteUI( this.lstEst, UI_FONT_PT, false, false );
   this.lstEst.headerVisible = false;
   this.lstEst.rootDecoration = false;
   this.lstEst.setMinSize( 125, 195 );
   var estilos = new Array( "Regular", "Bold", "Italic", "Bold Italic" );
   for ( var i = 0; i < estilos.length; ++i )
   {
      var n = new TreeBoxNode( this.lstEst );
      n.setText( 0, estilos[i] );
   }
   var idxEst = ( negActual ? 1 : 0 ) + ( curActual ? 2 : 0 );
   this.lstEst.currentNode = this.lstEst.child( idxEst );
   this.lstEst.onCurrentNodeUpdated = function( node )
   {
      if ( node != null )
      {
         var st = node.text( 0 );
         self.selNeg = ( st.indexOf( "Bold" ) != -1 );
         self.selCur = ( st.indexOf( "Italic" ) != -1 );
         self.muestra.repaint();
      }
   };
   this.poblarFuentes( "" );
   this.spTam = new SpinBox( this );
   aplicarFuenteUI( this.spTam, UI_FONT_PT, false, false );
   this.spTam.minValue = 6;
   this.spTam.maxValue = 300;
   this.spTam.value = tamActual;
   this.spTam.onValueUpdated = function( v )
   {
      self.selTam = v;
      self.muestra.repaint();
   };
   this.muestra = new Control( this );
   this.muestra.setMinSize( 380, 75 );
   this.muestra.onPaint = function()
   {
      var g = new VectorGraphics( this );
      g.fillRect( 0, 0, this.width, this.height, new Brush( 0xFF1E1E1E ) );
      g.pen = new Pen( 0xFF555555 );
      g.drawRect( 0, 0, this.width - 1, this.height - 1 );
      var f = crearFuente( self.selFam, Math.min( self.selTam, 42 ), self.selNeg, self.selCur );
      g.font = f;
      g.pen = new Pen( 0xFFFFFFFF );
      g.drawText( 12, Math.round( ( this.height + f.ascent ) / 2 ), "AaBbYyZz - M42 Orion 123" );
      g.end();
   };
   var col1 = new VerticalSizer;
   col1.spacing = 4;
   col1.add( lbl( this, "Font (Filter):", false ) );
   col1.add( this.edFiltro );
   col1.add( this.lstFam, 100 );
   var col2 = new VerticalSizer;
   col2.spacing = 4;
   col2.add( lbl( this, "Style:", false ) );
   col2.add( this.lstEst, 100 );
   var col3 = new VerticalSizer;
   col3.spacing = 4;
   col3.add( lbl( this, "Size (pt):", false ) );
   col3.add( this.spTam );
   col3.addStretch();
   var topRow = new HorizontalSizer;
   topRow.spacing = 8;
   topRow.add( col1, 50 );
   topRow.add( col2, 30 );
   topRow.add( col3, 20 );
   var bOk = makePaddedBtn( this, "OK", ":/icons/ok.png", 80 );
   bOk.onClick = function() { self.ok(); };
   var bCa = makePaddedBtn( this, "Cancel", ":/icons/cancel.png", 80 );
   bCa.onClick = function() { self.cancel(); };
   var btnR = new HorizontalSizer;
   btnR.spacing = 8;
   btnR.addStretch();
   btnR.add( bOk );
   btnR.add( bCa );
   var ms = new VerticalSizer;
   ms.margin = 10;
   ms.spacing = 8;
   ms.add( topRow, 100 );
   ms.add( lbl( this, "Sample:", false ) );
   ms.add( this.muestra );
   ms.add( btnR );
   this.sizer = ms;
   this.windowTitle = "System Font";
   this.adjustToContents();
}
WinFontDialog.prototype = new Dialog;
function compositeMaskOnBitmap( dstBmp, mBmp, color, opacity, shadow )
{
   if ( mBmp == null || opacity <= 0 )
      return;
   var bw = mBmp.width;
   var bh = mBmp.height;
   var cr = Color.red( color );
   var cg = Color.green( color );
   var cb = Color.blue( color );
   var op = opacity;
   var invCovNorm = 1.0 / ( 3.0 * 255.0 );
   if ( shadow )
   {
      for ( var y = 0; y < bh - 1; ++y )
      {
         for ( var x = 0; x < bw - 1; ++x )
         {
            var mp = mBmp.pixel( x, y );
            if ( ( mp & 0x00FFFFFF ) === 0 )
               continue;
            var cov = ( Color.red( mp ) + Color.green( mp ) + Color.blue( mp ) ) * invCovNorm;
            if ( cov > 0.002 )
            {
               var aS = cov * op * 0.70;
               var invAS = 1.0 - aS;
               var dp = dstBmp.pixel( x + 1, y + 1 );
               var dA = Color.alpha( dp ) / 255.0;
               var outA = aS + dA * invAS;
               if ( outA > 0 )
               {
                  var k = ( dA * invAS ) / outA;
                  var outR = Math.round( Color.red( dp ) * k );
                  var outG = Math.round( Color.green( dp ) * k );
                  var outB = Math.round( Color.blue( dp ) * k );
                  dstBmp.setPixel( x + 1, y + 1, Color.rgbaColor( outR, outG, outB, Math.round( outA * 255 ) ) );
               }
            }
         }
      }
   }
   for ( var y = 0; y < bh; ++y )
   {
      for ( var x = 0; x < bw; ++x )
      {
         var mp = mBmp.pixel( x, y );
         if ( ( mp & 0x00FFFFFF ) === 0 )
            continue;
         var cov = ( Color.red( mp ) + Color.green( mp ) + Color.blue( mp ) ) * invCovNorm;
         if ( cov > 0.002 )
         {
            var al = cov * op;
            var invAl = 1.0 - al;
            var dp = dstBmp.pixel( x, y );
            var dA = Color.alpha( dp ) / 255.0;
            var outA = al + dA * invAl;
            if ( outA > 0 )
            {
               var invOutA = 1.0 / outA;
               var dFactor = dA * invAl;
               var outR = Math.round( ( cr * al + Color.red( dp ) * dFactor ) * invOutA );
               var outG = Math.round( ( cg * al + Color.green( dp ) * dFactor ) * invOutA );
               var outB = Math.round( ( cb * al + Color.blue( dp ) * dFactor ) * invOutA );
               dstBmp.setPixel( x, y, Color.rgbaColor( outR, outG, outB, Math.round( outA * 255 ) ) );
            }
         }
      }
   }
}
function smoothBitmapEdges( srcBmp, strength )
{
   if ( srcBmp == null || strength <= 0 )
      return srcBmp;
   var w = srcBmp.width;
   var h = srcBmp.height;
   var out = new Bitmap( w, h );
   out.fill( 0x00000000 );
   var s = Math.max( 0.0, Math.min( 1.0, strength ) );
   var invS = 1.0 - s;
   var kW = new Array( 1, 2, 1, 2, 4, 2, 1, 2, 1 );
   var kX = new Array( -1, 0, 1, -1, 0, 1, -1, 0, 1 );
   var kY = new Array( -1, -1, -1, 0, 0, 0, 1, 1, 1 );
   for ( var y = 0; y < h; ++y )
   {
      for ( var x = 0; x < w; ++x )
      {
         var pCenter = srcBmp.pixel( x, y );
         var aC = Color.alpha( pCenter );
         var rC = Color.red( pCenter );
         var gC = Color.green( pCenter );
         var bC = Color.blue( pCenter );
         var sumA = 0, sumR = 0, sumG = 0, sumB = 0;
         for ( var k = 0; k < 9; ++k )
         {
            var nx = x + kX[k];
            var ny = y + kY[k];
            if ( nx < 0 || nx >= w || ny < 0 || ny >= h )
               continue;
            var p = srcBmp.pixel( nx, ny );
            var a = Color.alpha( p );
            if ( a > 0 )
            {
               var wt = kW[k];
               var aw = a * wt;
               sumA += aw;
               sumR += Color.red( p ) * aw;
               sumG += Color.green( p ) * aw;
               sumB += Color.blue( p ) * aw;
            }
         }
         if ( aC === 0 && sumA === 0 )
            continue;
         var blurA = sumA / 16.0;
         var finalA = Math.round( aC * invS + blurA * s );
         if ( finalA <= 0 )
            continue;
         var blurR = ( sumA > 0 ) ? ( sumR / sumA ) : rC;
         var blurG = ( sumA > 0 ) ? ( sumG / sumA ) : gC;
         var blurB = ( sumA > 0 ) ? ( sumB / sumA ) : bC;
         var finalR = Math.round( rC * invS + blurR * s );
         var finalG = Math.round( gC * invS + blurG * s );
         var finalB = Math.round( bC * invS + blurB * s );
         out.setPixel( x, y, Color.rgbaColor( finalR, finalG, finalB, finalA ) );
      }
   }
   return out;
}
function renderBitmap( d )
{
   var act = new Array();
   var maxW = 0;
   var titleGap = 6;
   var bodyGap  = ( d.lineSpacing !== undefined ) ? d.lineSpacing : 6;
   for ( var i = 0; i < d.rows.length; ++i )
   {
      var r = d.rows[i];
      var t = r.ed.text;
      if ( t.trim().length > 0 )
      {
         var f = crearFuente( r.fam, r.tam, r.neg, r.cur );
         var w = f.width( t );
         if ( w > maxW )
            maxW = w;
         act.push( { idx: i, t: t, f: f, w: w, h: f.height, o: r.op.value, c: r.col } );
      }
   }
   if ( act.length == 0 )
      return null;
   var firstF = act[0].f;
   var lastF  = act[act.length - 1].f;
   var topTrim   = Math.round( firstF.ascent * 0.24 );
   var bottomPad = Math.round( lastF.descent * 0.25 );
   var totH = 0;
   for ( var i = 0; i < act.length; ++i )
   {
      if ( i < act.length - 1 )
      {
         var gap = ( i == 0 ) ? titleGap : bodyGap;
         totH += act[i].h + gap;
      }
      else
         totH += act[i].f.ascent + bottomPad;
   }
   totH = Math.max( 1, totH - topTrim );
   var b = d.grosorMarco;
   var bleed = ( d.edgeSmooth > 0 ) ? 2 : 0;
   var bw = Math.max( 1, Math.ceil( maxW + ( d.margenH + b ) * 2 ) ) + bleed * 2;
   var bh = Math.max( 1, Math.ceil( totH + ( d.margenV + b ) * 2 ) ) + bleed * 2;
   var aM = d.opacidadMarco / 100.0;
   var hasFrame = ( b > 0 && aM > 0 );
   var hasAnyText = false;
   for ( var i = 0; i < act.length; ++i )
   {
      if ( act[i].o > 0 )
      {
         hasAnyText = true;
         break;
      }
   }
   if ( !hasFrame && !hasAnyText )
      return null;
   var bmp = new Bitmap( bw, bh );
   bmp.fill( 0x00000000 );
   var workBmp = new Bitmap( bw, bh );
   if ( hasFrame )
   {
      workBmp.fill( 0xFF000000 );
      var gf = new VectorGraphics( workBmp );
      gf.antialiasing = true;
      gf.brush = new Brush( 0x00000000 );
      gf.pen = new Pen( 0xFFFFFFFF, b );
      gf.drawRoundedRect( bleed + b / 2.0, bleed + b / 2.0, bw - bleed - b / 2.0, bh - bleed - b / 2.0, 1, 1 );
      gf.end();
      compositeMaskOnBitmap( bmp, workBmp, d.colorMarco, aM, false );
   }
   var cy = bleed + b + d.margenV - topTrim;
   var baseX = bleed + b + d.margenH;
   for ( var i = 0; i < act.length; ++i )
   {
      var it = act[i];
      var op = it.o / 100.0;
      if ( op > 0 )
      {
         var sx = baseX;
         if ( d.alineacion == 1 )
            sx = baseX + Math.round( ( maxW - it.w ) / 2.0 );
         else if ( d.alineacion == 2 )
            sx = baseX + Math.round( maxW - it.w );
         workBmp.fill( 0xFF000000 );
         var gt = new VectorGraphics( workBmp );
         gt.antialiasing = true;
         gt.textAntialiasing = true;
         gt.font = it.f;
         gt.pen = new Pen( 0xFFFFFFFF );
         gt.drawText( sx, cy + it.f.ascent, it.t );
         gt.end();
         compositeMaskOnBitmap( bmp, workBmp, it.c, op, true );
      }
      var stepGap = ( i == 0 ) ? titleGap : bodyGap;
      cy += it.h + stepGap;
   }
   if ( d.edgeSmooth > 0 )
      bmp = smoothBitmapEdges( bmp, d.edgeSmooth / 100.0 );
   if ( d.rotacion == 1 || d.rotacion == 2 )
      bmp = rotateBitmap90( bmp, d.rotacion );
   return bmp;
}
function rotateBitmap90( srcBmp, rotMode )
{
   if ( srcBmp == null || rotMode === undefined || rotMode === 0 )
      return srcBmp;
   var sw = srcBmp.width;
   var sh = srcBmp.height;
   var out = new Bitmap( sh, sw );
   out.fill( 0x00000000 );
   if ( rotMode == 1 )
   {
      for ( var y = 0; y < sh; ++y )
      {
         for ( var x = 0; x < sw; ++x )
         {
            var px = srcBmp.pixel( x, y );
            if ( px !== 0 )
               out.setPixel( y, sw - 1 - x, px );
         }
      }
   }
   else if ( rotMode == 2 )
   {
      for ( var y = 0; y < sh; ++y )
      {
         for ( var x = 0; x < sw; ++x )
         {
            var px = srcBmp.pixel( x, y );
            if ( px !== 0 )
               out.setPixel( sh - 1 - y, x, px );
         }
      }
   }
   return out;
}
function buildOverlayBitmap( srcBmp, opacityPct, scalePct )
{
   if ( srcBmp == null )
      return null;
   var factor = Math.max( 0.05, scalePct / 100.0 );
   var sw = srcBmp.width;
   var sh = srcBmp.height;
   var tw = Math.max( 1, Math.round( sw * factor ) );
   var th = Math.max( 1, Math.round( sh * factor ) );
   var out = new Bitmap( tw, th );
   out.fill( 0x00000000 );
   var alphaScale = Math.max( 0.0, Math.min( 1.0, opacityPct / 100.0 ) );
   if ( alphaScale <= 0 )
      return out;
   for ( var y = 0; y < th; ++y )
   {
      var fy = ( y + 0.5 ) / factor - 0.5;
      var y0 = Math.max( 0, Math.min( sh - 1, Math.floor( fy ) ) );
      var y1 = Math.max( 0, Math.min( sh - 1, y0 + 1 ) );
      var wy = Math.max( 0.0, Math.min( 1.0, fy - y0 ) );
      var wy0 = 1.0 - wy;
      for ( var x = 0; x < tw; ++x )
      {
         var fx = ( x + 0.5 ) / factor - 0.5;
         var x0 = Math.max( 0, Math.min( sw - 1, Math.floor( fx ) ) );
         var x1 = Math.max( 0, Math.min( sw - 1, x0 + 1 ) );
         var wx = Math.max( 0.0, Math.min( 1.0, fx - x0 ) );
         var wx0 = 1.0 - wx;
         var p00 = srcBmp.pixel( x0, y0 ), p10 = srcBmp.pixel( x1, y0 );
         var p01 = srcBmp.pixel( x0, y1 ), p11 = srcBmp.pixel( x1, y1 );
         var w00 = wx0 * wy0, w10 = wx * wy0, w01 = wx0 * wy, w11 = wx * wy;
         var a00 = Color.alpha( p00 ), a10 = Color.alpha( p10 );
         var a01 = Color.alpha( p01 ), a11 = Color.alpha( p11 );
         var aInterp = a00 * w00 + a10 * w10 + a01 * w01 + a11 * w11;
         if ( aInterp <= 0.5 )
            continue;
         var r = Math.round( ( Color.red( p00 ) * a00 * w00 + Color.red( p10 ) * a10 * w10 + Color.red( p01 ) * a01 * w01 + Color.red( p11 ) * a11 * w11 ) / aInterp );
         var g = Math.round( ( Color.green( p00 ) * a00 * w00 + Color.green( p10 ) * a10 * w10 + Color.green( p01 ) * a01 * w01 + Color.green( p11 ) * a11 * w11 ) / aInterp );
         var b = Math.round( ( Color.blue( p00 ) * a00 * w00 + Color.blue( p10 ) * a10 * w10 + Color.blue( p01 ) * a01 * w01 + Color.blue( p11 ) * a11 * w11 ) / aInterp );
         var a = Math.min( 255, Math.round( aInterp * alphaScale ) );
         out.setPixel( x, y, Color.rgbaColor( r, g, b, a ) );
      }
   }
   return out;
}
function esDesignacionGalactica( str )
{
   if ( !str )
      return false;
   var clean = str.trim();
   return /^G\d{1,3}\.\d+[+-]\d{1,2}\.\d+/i.test( clean );
}
function splitCsvLine( line, sep )
{
   if ( line.indexOf( "\"" ) < 0 )
      return line.split( sep );
   var cols = new Array();
   var cur = "";
   var inQuotes = false;
   for ( var i = 0; i < line.length; ++i )
   {
      var ch = line.charAt( i );
      if ( ch == "\"" )
      {
         if ( inQuotes && i + 1 < line.length && line.charAt( i + 1 ) == "\"" )
         {
            cur += "\"";
            ++i;
         }
         else
            inQuotes = !inQuotes;
      }
      else if ( ch == sep && !inQuotes )
      {
         cols.push( cur );
         cur = "";
      }
      else
         cur += ch;
   }
   cols.push( cur );
   return cols;
}
function resolveAstrometryDir( scriptDir )
{
   var candidates = new Array();
   try
   {
      if ( typeof CoreApplication !== "undefined" )
      {
         if ( CoreApplication.includeDirPath )
            candidates.push( joinPath( CoreApplication.includeDirPath, "pjsr/astrometry" ) );
         if ( CoreApplication.dirPath )
         {
            candidates.push( joinPath( CoreApplication.dirPath, "include/pjsr/astrometry" ) );
            candidates.push( joinPath( CoreApplication.dirPath, "../include/pjsr/astrometry" ) );
            candidates.push( joinPath( CoreApplication.dirPath, "../Resources/include/pjsr/astrometry" ) );
         }
      }
      else
      {
         if ( typeof coreIncludeDirPath !== "undefined" && coreIncludeDirPath )
            candidates.push( joinPath( coreIncludeDirPath, "pjsr/astrometry" ) );
         if ( typeof coreDirPath !== "undefined" && coreDirPath )
         {
            candidates.push( joinPath( coreDirPath, "include/pjsr/astrometry" ) );
            candidates.push( joinPath( coreDirPath, "../include/pjsr/astrometry" ) );
         }
      }
   }
   catch ( e ) {}
   if ( scriptDir && scriptDir.length > 0 )
   {
      candidates.push( joinPath( scriptDir, "include/pjsr/astrometry" ) );
      candidates.push( joinPath( scriptDir, "../include/pjsr/astrometry" ) );
      candidates.push( joinPath( scriptDir, "../../include/pjsr/astrometry" ) );
      candidates.push( joinPath( scriptDir, "../../../include/pjsr/astrometry" ) );
   }
   candidates.push( "C:/Program Files/PixInsight/include/pjsr/astrometry" );
   candidates.push( "/opt/PixInsight/include/pjsr/astrometry" );
   candidates.push( "/Applications/PixInsight/include/pjsr/astrometry" );
   candidates.push( "/Applications/PixInsight/PixInsight.app/Contents/Resources/include/pjsr/astrometry" );
   for ( var i = 0; i < candidates.length; ++i )
   {
      var dir = candidates[i];
      if ( File.exists( joinPath( dir, "Messier.csv" ) ) || File.exists( joinPath( dir, "NGC-IC.csv" ) ) )
         return dir;
   }
   return "";
}
function safeCelestialToImage( win, raDeg, decDeg )
{
   try
   {
      var pt = win.celestialToImage( new Point( raDeg, decDeg ) );
      if ( pt != null && !isNaN( pt.x ) && !isNaN( pt.y ) && isFinite( pt.x ) && isFinite( pt.y ) )
         return pt;
   }
   catch ( e ) {}
   return null;
}
function addEmbeddedListToCandidates( list, win, w, h, pCenter, radiusDeg, outCandidates, isStarCat, magOffset )
{
   if ( !list || list.length == 0 )
      return;
   var cosDec = Math.cos( pCenter.y * Math.PI / 180.0 );
   var maxDelta = radiusDeg * 1.35;
   var offset = ( magOffset !== undefined && !isNaN( magOffset ) ) ? magOffset : 0.0;
   for ( var i = 0; i < list.length; ++i )
   {
      var item = list[i];
      if ( !item || item.length < 3 )
         continue;
      var raDeg  = item[0];
      var decDeg = item[1];
      var name   = item[2];
      if ( isNaN( raDeg ) || isNaN( decDeg ) || !name )
         continue;
      if ( Math.abs( decDeg - pCenter.y ) > maxDelta )
         continue;
      var dRa = Math.abs( raDeg - pCenter.x );
      if ( dRa > 180.0 )
         dRa = 360.0 - dRa;
      if ( dRa * cosDec > maxDelta )
         continue;
      var pt = safeCelestialToImage( win, raDeg, decDeg );
      if ( pt != null && pt.x >= 20 && pt.x <= w - 20 && pt.y >= 20 && pt.y <= h - 20 )
      {
         var baseMag = ( item.length >= 4 && !isNaN( item[3] ) ) ? item[3] : 12.0;
         outCandidates.push( {
            x: Math.round( pt.x ),
            y: Math.round( pt.y ),
            name: String( name ).trim(),
            mag: baseMag + offset,
            isStar: !!isStarCat,
            visible: true
         } );
      }
   }
}
function scanCustomExternalCsvs( dirPath, win, w, h, pCenter, radiusDeg, outCandidates, isStarCat )
{
   if ( !dirPath || dirPath.length == 0 )
      return;
   if ( typeof FileFind !== "function" && typeof FileFind !== "object" )
      return;
   if ( typeof File.directoryExists === "function" && !File.directoryExists( dirPath ) )
      return;
   var skipBuiltIn = {
      "messier.csv": true,
      "ngc-ic.csv": true,
      "namedstars.csv": true
   };
   try
   {
      var ff = new FileFind;
      if ( ff.begin( joinPath( dirPath, "*.csv" ) ) )
      {
         do
         {
            if ( !ff.isDirectory && ff.name )
            {
               var lowerName = ff.name.toLowerCase();
               if ( !skipBuiltIn[lowerName] )
               {
                  var fullPath = joinPath( dirPath, ff.name );
                  parseAdPCsvCatalog( fullPath, win, w, h, pCenter, radiusDeg, outCandidates, true, !!isStarCat );
               }
            }
         }
         while ( ff.next() );
      }
   }
   catch ( e )
   {
      Console.warningln( "Custom CSV scan warning (" + dirPath + "): " + e.message );
   }
}
function calcularRadioCampoDeg( win, w, h, pCenter )
{
   var radiusDeg = 2.0;
   try
   {
      var pCorner = win.imageToCelestial( new Point( 0, 0 ) );
      if ( pCorner != null && !isNaN( pCorner.x ) && !isNaN( pCorner.y ) )
      {
         var rawDRa = Math.abs( pCorner.x - pCenter.x );
         if ( rawDRa > 180.0 )
            rawDRa = 360.0 - rawDRa;
         var dRa = rawDRa * Math.cos( pCenter.y * Math.PI / 180.0 );
         var dDec = pCorner.y - pCenter.y;
         radiusDeg = Math.max( 0.05, Math.min( 15.0, Math.sqrt( dRa * dRa + dDec * dDec ) ) );
      }
   }
   catch ( e ) {}
   return radiusDeg;
}
function parseAdPCsvCatalog( csvPath, win, w, h, pCenter, radiusDeg, outCandidates, includeCommonName, isStarCat )
{
   if ( !csvPath || !File.exists( csvPath ) )
      return;
   var lines = File.readLines( csvPath );
   if ( !lines || lines.length < 2 )
      return;
   var firstLn = lines[0].trim();
   if ( firstLn.length == 0 )
      return;
   var sep = ( firstLn.indexOf( "\t" ) >= 0 ) ? "\t" : ( ( firstLn.indexOf( ";" ) >= 0 ) ? ";" : "," );
   var headers = splitCsvLine( firstLn, sep );
   var idxId = -1, idxAlpha = -1, idxDelta = -1, idxMag = -1, idxCommon = -1;
   for ( var c = 0; c < headers.length; ++c )
   {
      var hName = headers[c].trim();
      var hLow = hName.toLowerCase();
      if ( hName == "id" || hLow == "name" || hLow == "object" )
         idxId = c;
      else if ( hName == "alpha" || hLow == "ra" || hLow == "raj2000" )
         idxAlpha = c;
      else if ( hName == "delta" || hLow == "dec" || hLow == "dej2000" )
         idxDelta = c;
      else if ( hLow == "magnitude" || hLow == "mag" || hLow == "vmag" || hLow == "gmag" )
         idxMag = c;
      else if ( hName == "Common name" || hLow == "common name" || hLow == "commonname" )
         idxCommon = c;
   }
   if ( idxId < 0 || idxAlpha < 0 || idxDelta < 0 )
      return;
   var cosDec = Math.cos( pCenter.y * Math.PI / 180.0 );
   for ( var i = 1; i < lines.length; ++i )
   {
      var ln = lines[i].trim();
      if ( ln.length == 0 || ln.charAt( 0 ) == "#" )
         continue;
      var cols = splitCsvLine( ln, sep );
      if ( cols.length <= Math.max( idxId, Math.max( idxAlpha, idxDelta ) ) )
         continue;
      var raDeg  = parseFloat( cols[idxAlpha] );
      var decDeg = parseFloat( cols[idxDelta] );
      if ( isNaN( raDeg ) || isNaN( decDeg ) )
         continue;
      if ( Math.abs( decDeg - pCenter.y ) > radiusDeg * 1.25 )
         continue;
      var dRa = Math.abs( raDeg - pCenter.x );
      if ( dRa > 180.0 )
         dRa = 360.0 - dRa;
      if ( dRa * cosDec > radiusDeg * 1.25 )
         continue;
      var pt = safeCelestialToImage( win, raDeg, decDeg );
      if ( pt != null && pt.x >= 20 && pt.x <= w - 20 && pt.y >= 20 && pt.y <= h - 20 )
      {
         var objId = cols[idxId].trim();
         if ( objId.length == 0 || esDesignacionGalactica( objId ) )
            continue;
         if ( includeCommonName && idxCommon >= 0 && cols.length > idxCommon )
         {
            var cName = cols[idxCommon].trim();
            if ( cName.length > 0 && cName.toLowerCase() != objId.toLowerCase() && !esDesignacionGalactica( cName ) )
               objId += " (" + cName + ")";
         }
         var magVal = ( idxMag >= 0 && cols.length > idxMag ) ? parseFloat( cols[idxMag] ) : NaN;
         if ( isNaN( magVal ) )
            magVal = 99.0;
         outCandidates.push( {
            x: Math.round( pt.x ),
            y: Math.round( pt.y ),
            name: objId,
            mag: magVal,
            isStar: isStarCat,
            visible: true
         } );
      }
   }
}
function buscarDeepSkyEnVista( view )
{
   var encontrados = new Array();
   if ( view == null || view.isNull )
      return encontrados;
   var win = view.window;
   var img = view.image;
   var w = img.width;
   var h = img.height;
   var pCenter = null;
   try { pCenter = win.imageToCelestial( new Point( w * 0.5, h * 0.5 ) ); }
   catch ( e ) { pCenter = null; }
   if ( pCenter == null || isNaN( pCenter.x ) || isNaN( pCenter.y ) )
   {
      Console.warningln( "DeepSky Finder: View '" + view.id + "' has NO astrometric solution (WCS). Run ImageSolver first." );
      return encontrados;
   }
   var radiusDeg = calcularRadioCampoDeg( win, w, h, pCenter );
   var candidates = new Array();
   var scriptDir     = File.extractDrive( #__FILE__ ) + File.extractDirectory( #__FILE__ );
   var astrometryDir = resolveAstrometryDir( scriptDir );
   if ( astrometryDir.length > 0 )
   {
      parseAdPCsvCatalog( joinPath( astrometryDir, "Messier.csv" ), win, w, h, pCenter, radiusDeg, candidates, true, false );
      parseAdPCsvCatalog( joinPath( astrometryDir, "NGC-IC.csv" ),  win, w, h, pCenter, radiusDeg, candidates, true, false );
      scanCustomExternalCsvs( astrometryDir, win, w, h, pCenter, radiusDeg, candidates, false );
   }
   else
      Console.warningln( "DeepSky Finder: PixInsight astrometry CSV directory not found; using embedded catalogs." );
   scanCustomExternalCsvs( joinPath( scriptDir, "Catalogs" ), win, w, h, pCenter, radiusDeg, candidates, false );
   var MELOTTE_CATALOG = new Array(
      new Array(  38.1833,  61.4500, "Melotte 15", 6.5 ),
      new Array(  51.0000,  49.0000, "Melotte 20 (Alpha Persei)", 1.2 ),
      new Array(  56.7500,  24.1167, "Melotte 22 (Pleiades)", 1.6 ),
      new Array(  66.7500,  15.8667, "Melotte 25 (Hyades)", 0.5 ),
      new Array( 186.2500,  26.1167, "Melotte 111 (Coma Cluster)", 1.8 ),
      new Array( 212.0000, -48.3500, "Melotte 105", 8.5 ),
      new Array( 169.3750, -60.7500, "Melotte 101", 8.0 ),
      new Array( 274.5000, -12.2333, "Melotte 186", 3.0 ),
      new Array( 321.5000,  46.2667, "Melotte 232", 6.0 )
   );
   addEmbeddedListToCandidates( MELOTTE_CATALOG, win, w, h, pCenter, radiusDeg, candidates, false, -4.0 );
   var SHARPLESS_CATALOG = new Array(
      new Array( 239.67, -26.15, "Sh2-1 (Pi Sco)", 8.0 ), new Array( 239.32, -22.58, "Sh2-2", 9.0 ),
      new Array( 240.32, -22.25, "Sh2-3", 9.0 ), new Array( 240.67, -21.75, "Sh2-4", 9.0 ),
      new Array( 260.45, -34.25, "Sh2-5 (Cat's Paw)", 8.0 ), new Array( 261.25, -34.18, "Sh2-6 (Lobster)", 8.5 ),
      new Array( 242.50, -19.50, "Sh2-7 (Rho Oph)", 8.5 ), new Array( 263.75, -32.58, "Sh2-8 (Prawn)", 8.0 ),
      new Array( 245.25, -25.58, "Sh2-9 (Sigma Sco)", 8.0 ), new Array( 257.50, -38.45, "Sh2-10 (Bug Nebula)", 9.0 ),
      new Array( 264.50, -32.50, "Sh2-11", 8.5 ), new Array( 265.12, -31.42, "Sh2-12", 8.5 ),
      new Array( 265.80, -30.15, "Sh2-13", 9.0 ), new Array( 266.25, -29.40, "Sh2-14", 9.0 ),
      new Array( 266.85, -28.90, "Sh2-15", 9.0 ), new Array( 267.10, -29.20, "Sh2-16", 9.0 ),
      new Array( 267.40, -28.80, "Sh2-17", 9.0 ), new Array( 267.65, -28.50, "Sh2-18", 9.0 ),
      new Array( 267.90, -28.10, "Sh2-19", 9.0 ), new Array( 268.15, -27.80, "Sh2-20", 9.0 ),
      new Array( 268.40, -27.40, "Sh2-21", 9.0 ), new Array( 268.75, -26.90, "Sh2-22", 9.0 ),
      new Array( 269.10, -26.40, "Sh2-23", 9.0 ), new Array( 238.50,  -3.50, "Sh2-24", 9.5 ),
      new Array( 270.92, -24.38, "Sh2-25 (Lagoon)", 4.6 ), new Array( 269.80, -24.90, "Sh2-26", 9.0 ),
      new Array( 249.25, -10.55, "Sh2-27 (Zeta Oph)", 6.0 ), new Array( 270.20, -23.80, "Sh2-28", 9.0 ),
      new Array( 272.45, -24.08, "Sh2-29 (NGC 6559)", 7.5 ), new Array( 270.68, -23.03, "Sh2-30 (Trifid)", 6.3 ),
      new Array( 272.25, -23.65, "Sh2-31 (IC 4684)", 8.5 ), new Array( 272.35, -23.45, "Sh2-32 (IC 4685)", 8.5 ),
      new Array( 265.50, -15.80, "Sh2-33", 9.5 ), new Array( 273.15, -21.45, "Sh2-34", 8.5 ),
      new Array( 273.85, -20.30, "Sh2-35", 8.5 ), new Array( 247.50, -14.20, "Sh2-36", 9.5 ),
      new Array( 274.20, -19.80, "Sh2-37", 8.5 ), new Array( 274.55, -19.10, "Sh2-38", 8.5 ),
      new Array( 274.90, -18.50, "Sh2-39", 8.5 ), new Array( 275.20, -18.10, "Sh2-40", 9.0 ),
      new Array( 274.10, -16.80, "Sh2-41 (IC 4701)", 8.0 ), new Array( 274.40, -16.40, "Sh2-42", 9.0 ),
      new Array( 274.75, -15.90, "Sh2-43", 9.0 ), new Array( 275.10, -15.40, "Sh2-44", 8.5 ),
      new Array( 275.20, -16.18, "Sh2-45 (Omega/Swan)", 6.0 ), new Array( 271.50, -14.15, "Sh2-46", 8.5 ),
      new Array( 274.60, -14.60, "Sh2-47", 9.0 ), new Array( 275.55, -14.65, "Sh2-48", 8.5 ),
      new Array( 274.70, -13.81, "Sh2-49 (Eagle)", 6.0 ), new Array( 276.40, -13.20, "Sh2-50", 8.5 ),
      new Array( 276.80, -12.60, "Sh2-51", 9.0 ), new Array( 277.15, -12.10, "Sh2-52", 9.0 ),
      new Array( 276.25, -13.15, "Sh2-53", 8.5 ), new Array( 274.45, -11.72, "Sh2-54 (NGC 6604)", 7.0 ),
      new Array( 278.10, -11.40, "Sh2-55", 9.0 ), new Array( 277.80, -10.20, "Sh2-56", 9.0 ),
      new Array( 277.45,  -8.80, "Sh2-57", 9.0 ), new Array( 278.80,  -8.40, "Sh2-58", 9.0 ),
      new Array( 279.20,  -7.60, "Sh2-59", 9.0 ), new Array( 279.55,  -6.90, "Sh2-60", 9.0 ),
      new Array( 278.40,  -5.10, "Sh2-61", 9.0 ), new Array( 279.80,  -3.80, "Sh2-62", 9.0 ),
      new Array( 276.50,  -4.20, "Sh2-63", 9.5 ), new Array( 277.95,  -2.12, "Sh2-64 (W40)", 8.5 ),
      new Array( 281.80,  -3.65, "Sh2-65", 9.0 ), new Array( 281.45,  -2.10, "Sh2-66", 9.0 ),
      new Array( 282.30,  -1.40, "Sh2-67", 9.0 ), new Array( 276.24,   0.86, "Sh2-68 (Flaming Skull)", 10.5 ),
      new Array( 281.10,  -0.30, "Sh2-69", 9.0 ), new Array( 278.60,   0.40, "Sh2-70", 9.5 ),
      new Array( 285.50,   2.15, "Sh2-71", 10.0 ), new Array( 286.10,   2.50, "Sh2-72", 9.5 ),
      new Array( 273.50,  18.20, "Sh2-73", 9.5 ), new Array( 287.20,   5.50, "Sh2-74", 9.0 ),
      new Array( 286.40,   6.20, "Sh2-75", 9.0 ), new Array( 287.80,   7.80, "Sh2-76", 9.0 ),
      new Array( 288.20,   8.40, "Sh2-77", 9.0 ), new Array( 288.60,   9.10, "Sh2-78", 9.0 ),
      new Array( 289.10,   9.80, "Sh2-79", 9.0 ), new Array( 296.01,  14.95, "Sh2-80", 10.5 ),
      new Array( 290.40,  14.20, "Sh2-81", 9.0 ), new Array( 292.60,  18.25, "Sh2-82 (Little Cocoon)", 8.5 ),
      new Array( 291.20,  20.80, "Sh2-83", 9.5 ), new Array( 297.25,  18.42, "Sh2-84", 8.5 ),
      new Array( 293.80,  22.40, "Sh2-85", 9.0 ), new Array( 295.80,  23.30, "Sh2-86 (NGC 6820)", 7.5 ),
      new Array( 296.55,  24.58, "Sh2-87", 8.5 ), new Array( 296.65,  25.21, "Sh2-88", 8.0 ),
      new Array( 297.50,  26.80, "Sh2-89", 9.0 ), new Array( 297.32,  26.85, "Sh2-90", 8.5 ),
      new Array( 293.20,  29.85, "Sh2-91", 8.5 ), new Array( 296.80,  28.20, "Sh2-92", 9.0 ),
      new Array( 298.75,  27.22, "Sh2-93", 8.5 ), new Array( 295.10,  30.60, "Sh2-94", 9.0 ),
      new Array( 294.20,  29.10, "Sh2-95", 9.0 ), new Array( 294.80,  31.20, "Sh2-96", 9.0 ),
      new Array( 300.25,  30.25, "Sh2-97", 9.0 ), new Array( 300.12,  31.45, "Sh2-98", 9.0 ),
      new Array( 300.20,  33.52, "Sh2-99", 8.5 ), new Array( 300.45,  33.48, "Sh2-100", 8.5 ),
      new Array( 302.55,  36.18, "Sh2-101 (Tulip Nebula)", 7.8 ), new Array( 312.50,  30.70, "Sh2-102", 7.0 ),
      new Array( 312.78,  30.72, "Sh2-103 (Veil Nebula)", 7.0 ), new Array( 304.45,  36.75, "Sh2-104", 8.5 ),
      new Array( 303.03,  38.35, "Sh2-105 (Crescent)", 7.4 ), new Array( 306.85,  37.38, "Sh2-106 (Snow Angel)", 8.5 ),
      new Array( 304.80,  39.40, "Sh2-107", 9.0 ), new Array( 306.25,  40.07, "Sh2-108 (Sadr Butterfly)", 6.5 ),
      new Array( 308.00,  40.50, "Sh2-109 (Cygnus X)", 6.0 ), new Array( 312.20,  36.50, "Sh2-110", 9.0 ),
      new Array( 316.50,  38.20, "Sh2-111", 9.0 ), new Array( 308.48,  45.65, "Sh2-112", 8.0 ),
      new Array( 317.80,  42.50, "Sh2-113", 9.0 ), new Array( 319.20,  42.10, "Sh2-114 (Flying Dragon)", 8.5 ),
      new Array( 308.70,  46.88, "Sh2-115", 8.0 ), new Array( 308.85,  46.95, "Sh2-116 (Abell 71)", 9.5 ),
      new Array( 314.68,  44.33, "Sh2-117 (North America)", 4.0 ), new Array( 318.50,  45.20, "Sh2-118", 9.0 ),
      new Array( 319.65,  46.68, "Sh2-119 (Clamshell)", 7.0 ), new Array( 320.80,  48.10, "Sh2-120", 9.0 ),
      new Array( 321.40,  49.50, "Sh2-121", 9.0 ), new Array( 334.50,  38.20, "Sh2-122", 9.5 ),
      new Array( 325.20,  47.80, "Sh2-123", 9.0 ), new Array( 324.55,  50.35, "Sh2-124", 8.5 ),
      new Array( 328.40,  47.27, "Sh2-125 (Cocoon)", 7.2 ), new Array( 338.50,  39.50, "Sh2-126", 7.5 ),
      new Array( 322.15,  54.62, "Sh2-127", 9.0 ), new Array( 323.05,  55.88, "Sh2-128", 9.0 ),
      new Array( 317.95,  59.98, "Sh2-129 (Flying Bat)", 7.5 ), new Array( 323.50,  56.80, "Sh2-130", 9.0 ),
      new Array( 324.74,  57.49, "Sh2-131 (IC 1396)", 5.5 ), new Array( 334.70,  56.10, "Sh2-132 (Lion Nebula)", 8.0 ),
      new Array( 332.10,  58.50, "Sh2-133", 9.0 ), new Array( 333.80,  59.40, "Sh2-134", 8.5 ),
      new Array( 335.58,  58.72, "Sh2-135", 8.5 ), new Array( 318.20,  68.25, "Sh2-136 (Ghost Nebula)", 8.0 ),
      new Array( 328.50,  65.50, "Sh2-137", 8.5 ), new Array( 338.20,  58.45, "Sh2-138", 9.0 ),
      new Array( 338.15,  58.60, "Sh2-139", 9.0 ), new Array( 334.82,  63.32, "Sh2-140", 8.0 ),
      new Array( 341.95,  58.82, "Sh2-141", 9.0 ), new Array( 341.80,  58.10, "Sh2-142 (Wizard Nebula)", 7.5 ),
      new Array( 342.40,  58.25, "Sh2-143", 9.0 ), new Array( 342.80,  59.80, "Sh2-144", 9.0 ),
      new Array( 337.20,  64.80, "Sh2-145", 9.0 ), new Array( 345.62,  59.92, "Sh2-146", 9.0 ),
      new Array( 345.75,  58.55, "Sh2-147", 9.0 ), new Array( 344.05,  58.48, "Sh2-148", 9.0 ),
      new Array( 344.10,  58.53, "Sh2-149", 9.0 ), new Array( 338.50,  66.20, "Sh2-150", 9.0 ),
      new Array( 344.80,  56.50, "Sh2-151", 9.0 ), new Array( 344.68,  58.78, "Sh2-152", 8.5 ),
      new Array( 344.75,  58.75, "Sh2-153", 8.5 ), new Array( 344.20,  61.50, "Sh2-154", 8.5 ),
      new Array( 344.20,  62.60, "Sh2-155 (Cave Nebula)", 7.7 ), new Array( 346.28,  60.25, "Sh2-156 (IC 1470)", 8.5 ),
      new Array( 349.00,  60.00, "Sh2-157 (Lobster Claw)", 7.8 ), new Array( 348.42,  61.50, "Sh2-158 (NGC 7538)", 8.0 ),
      new Array( 348.88,  61.12, "Sh2-159", 8.5 ), new Array( 348.50,  62.80, "Sh2-160", 8.5 ),
      new Array( 349.45,  61.85, "Sh2-161", 8.5 ), new Array( 350.18,  61.20, "Sh2-162 (Bubble Nebula)", 8.5 ),
      new Array( 353.25,  60.75, "Sh2-163", 8.5 ), new Array( 354.55,  59.95, "Sh2-164", 9.0 ),
      new Array( 354.92,  61.92, "Sh2-165", 9.0 ), new Array( 356.50,  61.35, "Sh2-166", 9.0 ),
      new Array( 353.85,  64.85, "Sh2-167", 9.5 ), new Array( 358.25,  60.45, "Sh2-168 (IC 1521)", 8.5 ),
      new Array( 358.45,  60.35, "Sh2-169", 9.0 ), new Array(   0.45,  64.62, "Sh2-170 (Little Rosette)", 8.5 ),
      new Array(   1.25,  67.25, "Sh2-171 (NGC 7822)", 8.0 ), new Array(   3.90,  61.25, "Sh2-172", 9.0 ),
      new Array(   6.50,  61.80, "Sh2-173 (Phantom)", 8.5 ), new Array( 178.25,  80.95, "Sh2-174 (Valentine Rose)", 11.0 ),
      new Array(   6.85,  64.68, "Sh2-175", 9.0 ), new Array(   7.95,  57.38, "Sh2-176", 10.5 ),
      new Array(   9.50,  62.35, "Sh2-177", 9.0 ), new Array(  10.20,  63.50, "Sh2-178", 9.0 ),
      new Array(  11.80,  62.80, "Sh2-179", 9.5 ), new Array(  12.25,  62.35, "Sh2-180", 9.0 ),
      new Array(  12.60,  62.10, "Sh2-181", 9.0 ), new Array(  12.55,  64.65, "Sh2-182", 9.0 ),
      new Array(  13.60,  65.75, "Sh2-183", 8.5 ), new Array(  14.20,  56.60, "Sh2-184 (Pacman Nebula)", 7.5 ),
      new Array(  14.85,  60.85, "Sh2-185 (Ghost of Cas)", 7.0 ), new Array(  17.20,  63.15, "Sh2-186", 9.0 ),
      new Array(  20.75,  61.85, "Sh2-187", 8.5 ), new Array(  22.64,  58.41, "Sh2-188 (Shrimp PN)", 10.0 ),
      new Array(  23.50,  64.10, "Sh2-189", 9.0 ), new Array(  38.18,  61.45, "Sh2-190 (Heart Nebula)", 6.5 ),
      new Array(  39.50,  61.90, "Sh2-191", 9.0 ), new Array(  41.80,  61.95, "Sh2-192", 9.0 ),
      new Array(  41.95,  61.90, "Sh2-193", 9.0 ), new Array(  42.05,  61.92, "Sh2-194", 9.0 ),
      new Array(  42.40,  59.60, "Sh2-195", 9.0 ), new Array(  42.95,  62.20, "Sh2-196", 9.0 ),
      new Array(  43.50,  59.40, "Sh2-197", 9.0 ), new Array(  44.10,  59.80, "Sh2-198", 9.0 ),
      new Array(  42.90,  60.43, "Sh2-199 (Soul Nebula)", 6.5 ), new Array(  47.75,  62.80, "Sh2-200 (Bear Claw PN)", 10.5 ),
      new Array(  45.85,  60.45, "Sh2-201", 8.5 ), new Array(  49.50,  59.50, "Sh2-202 (Stock 23 Region)", 7.5 ),
      new Array(  50.80,  54.80, "Sh2-203", 9.0 ), new Array(  58.80,  57.80, "Sh2-204", 8.5 ),
      new Array(  58.20,  53.20, "Sh2-205", 8.0 ), new Array(  60.85,  51.30, "Sh2-206 (NGC 1491)", 8.0 ),
      new Array(  59.95,  53.15, "Sh2-207", 9.5 ), new Array(  64.90,  52.98, "Sh2-208", 9.0 ),
      new Array(  62.80,  51.15, "Sh2-209", 8.5 ), new Array(  66.80,  51.50, "Sh2-210", 9.0 ),
      new Array(  69.20,  50.45, "Sh2-211", 9.0 ), new Array(  70.15,  50.45, "Sh2-212 (NGC 1624)", 8.5 ),
      new Array(  70.40,  47.40, "Sh2-213", 9.0 ), new Array(  70.60,  47.10, "Sh2-214", 9.0 ),
      new Array(  70.85,  46.85, "Sh2-215", 9.0 ), new Array(  71.03,  46.70, "Sh2-216 (Closest PN)", 11.0 ),
      new Array(  74.65,  47.98, "Sh2-217", 9.0 ), new Array(  75.20,  40.80, "Sh2-218", 9.5 ),
      new Array(  74.05,  47.38, "Sh2-219", 9.0 ), new Array(  60.20,  36.43, "Sh2-220 (California Nebula)", 6.0 ),
      new Array(  75.50,  46.50, "Sh2-221 (HBH 3 SNR)", 8.5 ), new Array(  67.50,  35.25, "Sh2-222 (Vulture Head)", 8.5 ),
      new Array(  80.20,  42.50, "Sh2-223", 9.0 ), new Array(  81.80,  42.95, "Sh2-224 (Rice Hat SNR)", 9.5 ),
      new Array(  81.65,  37.40, "Sh2-225", 9.0 ), new Array(  82.80,  38.10, "Sh2-226", 9.0 ),
      new Array(  83.40,  38.90, "Sh2-227", 9.0 ), new Array(  83.45,  37.45, "Sh2-228", 9.0 ),
      new Array(  79.05,  34.45, "Sh2-229 (Flaming Star)", 7.0 ), new Array(  78.50,  34.10, "Sh2-230", 8.5 ),
      new Array(  84.80,  35.90, "Sh2-231", 8.5 ), new Array(  85.65,  36.15, "Sh2-232", 8.0 ),
      new Array(  84.60,  35.80, "Sh2-233", 9.0 ), new Array(  82.05,  34.25, "Sh2-234 (Spider Nebula)", 8.0 ),
      new Array(  85.25,  35.85, "Sh2-235", 8.5 ), new Array(  80.65,  33.40, "Sh2-236 (Tadpoles Nebula)", 7.5 ),
      new Array(  82.85,  34.25, "Sh2-237 (NGC 1931)", 8.5 ), new Array(  65.48,  19.53, "Sh2-238 (Hind's Variable)", 10.0 ),
      new Array(  67.80,  18.10, "Sh2-239 (LDN 1551)", 10.0 ), new Array(  85.10,  28.00, "Sh2-240 (Spaghetti Nebula)", 8.0 ),
      new Array(  91.05,  30.25, "Sh2-241", 9.0 ), new Array(  88.10,  27.00, "Sh2-242", 9.0 ),
      new Array(  89.40,  24.80, "Sh2-243", 9.0 ), new Array(  83.63,  22.01, "Sh2-244 (M1 Crab Nebula)", 8.4 ),
      new Array(  62.00,  -5.00, "Sh2-245 (Eridanus Loop)", 7.5 ), new Array(  72.50,  14.20, "Sh2-246", 9.0 ),
      new Array(  92.15,  21.60, "Sh2-247", 8.5 ), new Array(  94.20,  22.50, "Sh2-248 (Jellyfish Nebula)", 7.5 ),
      new Array(  94.80,  23.10, "Sh2-249", 8.0 ), new Array(  86.20,  16.80, "Sh2-250", 9.0 ),
      new Array(  86.80,  16.50, "Sh2-251", 9.0 ), new Array(  92.40,  20.50, "Sh2-252 (Monkey Head)", 7.0 ),
      new Array(  96.20,  20.10, "Sh2-253", 9.0 ), new Array(  93.05,  18.02, "Sh2-254", 8.5 ),
      new Array(  93.22,  17.98, "Sh2-255", 8.5 ), new Array(  93.15,  17.95, "Sh2-256", 9.0 ),
      new Array(  93.18,  17.99, "Sh2-257", 8.5 ), new Array(  93.35,  17.92, "Sh2-258", 9.0 ),
      new Array(  92.85,  17.45, "Sh2-259", 9.0 ), new Array(  89.50,  12.50, "Sh2-260", 9.0 ),
      new Array(  92.22,  15.82, "Sh2-261 (Lower's Nebula)", 8.0 ), new Array(  88.20,  11.80, "Sh2-262", 9.0 ),
      new Array(  80.40,   8.40, "Sh2-263 (Raspberry Nebula)", 8.5 ), new Array(  83.80,   9.90, "Sh2-264 (Lambda Ori Ring)", 5.5 ),
      new Array(  80.10,   7.20, "Sh2-265", 8.5 ), new Array(  94.68,  15.28, "Sh2-266", 9.5 ),
      new Array(  93.95,  14.25, "Sh2-267", 9.0 ), new Array(  94.80,  13.50, "Sh2-268", 8.5 ),
      new Array(  93.65,  13.82, "Sh2-269", 9.0 ), new Array(  92.55,  12.80, "Sh2-270", 9.5 ),
      new Array(  93.75,  12.35, "Sh2-271", 9.0 ), new Array(  93.80,  12.30, "Sh2-272", 9.0 ),
      new Array( 100.24,   9.90, "Sh2-273 (Cone Nebula)", 6.5 ), new Array( 112.26,  13.25, "Sh2-274 (Medusa Nebula)", 10.2 ),
      new Array(  98.00,   4.95, "Sh2-275 (Rosette Nebula)", 5.5 ), new Array(  86.50,  -3.00, "Sh2-276 (Barnard's Loop)", 5.0 ),
      new Array(  85.43,  -1.90, "Sh2-277 (Flame Nebula)", 6.0 ), new Array(  80.20,  -4.50, "Sh2-278 (Witch Head)", 8.5 ),
      new Array(  83.85,  -4.87, "Sh2-279 (Running Man)", 7.0 ), new Array(  98.60,   2.55, "Sh2-280", 8.0 ),
      new Array(  83.82,  -5.39, "Sh2-281 (M42 Orion)", 4.0 ), new Array(  99.50,   1.50, "Sh2-282", 8.5 ),
      new Array( 100.80,   0.80, "Sh2-283", 9.0 ), new Array( 101.25,   0.22, "Sh2-284", 8.0 ),
      new Array( 103.80,  -0.50, "Sh2-285", 9.0 ), new Array( 104.20,  -4.50, "Sh2-286", 9.0 ),
      new Array( 104.90,  -4.80, "Sh2-287", 8.5 ), new Array( 107.15,  -4.32, "Sh2-288", 9.0 ),
      new Array( 106.80, -11.20, "Sh2-289", 9.0 ), new Array( 133.55,   8.90, "Sh2-290 (Abell 31)", 11.5 ),
      new Array( 106.20,  -8.10, "Sh2-291", 9.0 ), new Array( 106.10, -10.45, "Sh2-292 (Seagull Head)", 7.0 ),
      new Array( 106.40, -11.20, "Sh2-293", 8.5 ), new Array( 109.10,  -9.42, "Sh2-294", 9.0 ),
      new Array( 106.80, -11.50, "Sh2-295", 8.5 ), new Array( 106.50, -11.30, "Sh2-296 (Seagull Wings)", 7.0 ),
      new Array( 106.32, -12.33, "Sh2-297 (Ced 90)", 8.5 ), new Array( 109.60, -13.26, "Sh2-298 (Thor's Helmet)", 8.5 ),
      new Array( 112.70, -15.30, "Sh2-299", 9.0 ), new Array( 112.80, -15.25, "Sh2-300", 9.0 ),
      new Array( 107.45, -18.50, "Sh2-301", 8.5 ), new Array( 112.90, -16.95, "Sh2-302", 8.5 ),
      new Array( 111.50, -18.20, "Sh2-303", 9.0 ), new Array( 111.20, -18.80, "Sh2-304", 9.0 ),
      new Array( 112.50, -18.55, "Sh2-305", 9.0 ), new Array( 112.95, -19.25, "Sh2-306", 8.5 ),
      new Array( 113.90, -18.75, "Sh2-307", 9.0 ), new Array( 103.55, -23.93, "Sh2-308 (Dolphin Head)", 8.5 ),
      new Array( 114.20, -19.40, "Sh2-309", 9.0 ), new Array( 109.50, -24.80, "Sh2-310 (Tau CMa)", 7.0 ),
      new Array( 118.10, -26.45, "Sh2-311 (NGC 2467)", 8.0 ), new Array( 126.50, -42.50, "Sh2-312 (Gum Nebula)", 7.5 ),
      new Array( 205.17, -19.88, "Sh2-313 (Abell 36)", 13.0 )
   );
   addEmbeddedListToCandidates( SHARPLESS_CATALOG, win, w, h, pCenter, radiusDeg, candidates, false, -3.5 );
   var DARK_NEBULAE_CATALOG = new Array(
      new Array(  52.2500,  31.3500, "B 1 / B 3 (NGC 1333 Dark)", 10.0 ),
      new Array(  68.0000,  26.0000, "B 22 / Taurus Molecular Cloud", 10.0 ),
      new Array(  85.1896,  -1.9428, "B 33 (Horsehead Nebula)", 9.0 ),
      new Array(  86.6875,   0.0750, "LDN 1622 (Boogeyman Nebula)", 10.0 ),
      new Array( 246.8000, -24.5000, "B 42 / Rho Ophiuchi Dark", 9.0 ),
      new Array( 260.9000, -23.8000, "B 72 (Snake Nebula)", 9.5 ),
      new Array( 261.2000, -25.5000, "B 59 / Pipe Nebula", 9.0 ),
      new Array( 273.5000, -18.2000, "B 92 / B 93", 9.5 ),
      new Array( 295.2000,  10.5000, "B 142 / B 143 (Barnard's E)", 9.0 ),
      new Array( 312.7500,  44.3667, "LDN 935 (Gulf of Mexico)", 9.0 ),
      new Array( 324.7400,  57.4889, "B 160 / B 161 (IC 1396 Dark)", 9.5 ),
      new Array( 328.4000,  47.2667, "B 168 (Cocoon Dark Lane)", 9.5 ),
      new Array( 338.8000,  75.2000, "LDN 1251 (Rotten Fish Nebula)", 10.5 ),
      new Array( 315.5000,  68.1500, "LDN 1172 / Iris Dark", 10.0 )
   );
   addEmbeddedListToCandidates( DARK_NEBULAE_CATALOG, win, w, h, pCenter, radiusDeg, candidates, false, -3.0 );
   var PLANETARY_NEBULAE_CATALOG = new Array(
      new Array(   3.1554,  69.1742, "Abell 1", 15.8 ), new Array(  11.3946,  57.9597, "Abell 2", 15.6 ),
      new Array(  33.0275,  64.1508, "Abell 3", 15.8 ), new Array(  41.3492,  42.5514, "Abell 4", 16.5 ),
      new Array(  43.0617,  50.5983, "Abell 5", 16.2 ), new Array(  44.6746,  64.5017, "Abell 6", 15.2 ),
      new Array(  75.7813, -15.6064, "Abell 7", 13.2 ), new Array(  76.6600,  39.1358, "Abell 8", 15.5 ),
      new Array(  82.1854,  36.0322, "Abell 9", 16.6 ), new Array(  82.9408,   6.9339, "Abell 10", 14.0 ),
      new Array(  84.3429,   8.2633, "Abell 11", 15.4 ), new Array(  90.5833,   9.6539, "Abell 12 (Hidden PN)", 13.9 ),
      new Array(  91.1996,   3.9433, "Abell 13", 14.3 ), new Array(  92.7863,  11.7789, "Abell 14", 15.7 ),
      new Array(  96.7583, -25.3806, "Abell 15", 14.8 ), new Array( 100.9813,  61.7903, "Abell 16", 15.0 ),
      new Array( 102.1479,  -9.5436, "Abell 17", 15.6 ), new Array( 104.0608,  -2.8858, "Abell 18", 15.4 ),
      new Array( 104.9838,  14.6092, "Abell 19", 15.8 ), new Array( 110.7404,   1.7592, "Abell 20", 14.8 ),
      new Array( 112.2613,  13.2467, "Abell 21 (Medusa)", 10.2 ), new Array( 114.0313,   2.7081, "Abell 22", 14.5 ),
      new Array( 115.8250, -34.7539, "Abell 23", 15.2 ), new Array( 117.9067,   3.0058, "Abell 24", 13.6 ),
      new Array( 121.6938,  -2.8764, "Abell 25", 15.0 ), new Array( 122.2567, -32.6736, "Abell 26", 15.5 ),
      new Array( 127.9646, -32.0975, "Abell 27", 15.1 ), new Array( 130.3983,  58.2300, "Abell 28", 15.4 ),
      new Array( 130.0788, -20.9097, "Abell 29", 14.2 ), new Array( 131.7229,  17.8794, "Abell 30", 15.6 ),
      new Array( 133.5550,   8.8981, "Abell 31 (Sh2-290)", 11.5 ), new Array( 139.0400,  -6.3264, "Abell 32", 15.3 ),
      new Array( 144.7879,  -2.8089, "Abell 33 (Diamond Ring)", 13.4 ), new Array( 146.3975, -13.1711, "Abell 34", 14.8 ),
      new Array( 193.3867, -22.8731, "Abell 35", 13.0 ), new Array( 205.1721, -19.8819, "Abell 36", 13.0 ),
      new Array( 210.8579, -17.2272, "Abell 37", 13.9 ), new Array( 245.8250, -31.7494, "Abell 38", 14.5 ),
      new Array( 246.8904,  27.9092, "Abell 39", 13.7 ), new Array( 252.1438, -21.0142, "Abell 40", 15.6 ),
      new Array( 262.2583, -15.2178, "Abell 41", 15.1 ), new Array( 262.8750,  -8.3194, "Abell 42", 15.5 ),
      new Array( 268.3846,  10.6233, "Abell 43", 14.7 ), new Array( 277.5488, -16.7575, "Abell 44", 14.5 ),
      new Array( 277.5642, -11.6158, "Abell 45", 15.2 ), new Array( 277.8263,  26.9369, "Abell 46", 14.9 ),
      new Array( 278.8442,  -0.2306, "Abell 47", 15.8 ), new Array( 280.6954,  -3.2214, "Abell 48", 15.5 ),
      new Array( 283.3667,  -6.4797, "Abell 49", 15.6 ), new Array( 284.8325,  48.4656, "Abell 50", 14.6 ),
      new Array( 285.2558, -18.2042, "Abell 51", 14.8 ), new Array( 286.1346,  17.9519, "Abell 52", 15.4 ),
      new Array( 286.6913,   6.3978, "Abell 53", 15.2 ), new Array( 287.1667,  22.9839, "Abell 54", 15.8 ),
      new Array( 287.6075,  -2.3400, "Abell 55", 14.5 ), new Array( 288.2754,   2.8800, "Abell 56", 15.1 ),
      new Array( 289.2738,  25.6258, "Abell 57", 15.4 ), new Array( 289.5854,   1.7831, "Abell 58", 15.7 ),
      new Array( 289.6667,  19.5758, "Abell 59", 15.6 ), new Array( 289.8242, -12.2433, "Abell 60", 15.3 ),
      new Array( 289.7925,  46.2478, "Abell 61", 13.8 ), new Array( 293.3242,  10.6164, "Abell 62", 14.2 ),
      new Array( 295.5433,  17.0872, "Abell 63", 14.7 ), new Array( 296.4008,   5.5644, "Abell 64", 15.8 ),
      new Array( 296.6425, -23.1369, "Abell 65", 14.0 ), new Array( 299.3813, -21.6128, "Abell 66", 14.3 ),
      new Array( 299.6138,   3.0492, "Abell 67", 15.4 ), new Array( 300.0442,  21.7153, "Abell 68", 15.6 ),
      new Array( 304.9917,  38.4006, "Abell 69", 15.7 ), new Array( 307.8883,  -7.0883, "Abell 70", 14.3 ),
      new Array( 308.0967,  47.3481, "Abell 71", 14.0 ), new Array( 312.5083,  13.5583, "Abell 72", 14.2 ),
      new Array( 314.1125,  57.4342, "Abell 73", 15.5 ), new Array( 319.2179,  24.1478, "Abell 74", 13.7 ),
      new Array( 321.5983,  62.8922, "Abell 75", 15.2 ), new Array( 322.5125,  -2.8044, "Abell 76", 15.6 ),
      new Array( 323.0425,  55.8786, "Abell 77", 15.3 ), new Array( 323.8725,  31.6958, "Abell 78", 13.4 ),
      new Array( 336.5721,  54.8272, "Abell 79", 14.6 ), new Array( 338.6896,  52.4350, "Abell 80", 14.5 ),
      new Array( 341.0604,  80.4422, "Abell 81", 14.4 ), new Array( 356.4492,  57.0664, "Abell 82", 14.1 ),
      new Array( 356.6950,  54.7467, "Abell 83", 15.7 ), new Array( 356.9333,  51.3989, "Abell 84", 14.5 ),
      new Array( 359.7708,  62.4667, "Abell 85 (CTB 1)", 14.8 ), new Array(   0.3917,  70.7083, "Abell 86", 15.6 ),
      new Array(  38.1833,  57.8000, "WeBo 1", 14.5 ), new Array(  41.6167,  50.2667, "HFG 1", 13.8 ),
      new Array(  62.1708,  60.9200, "PuWe 1", 15.5 ), new Array( 119.4625,  53.4214, "Jones-Emberson 1", 14.0 ),
      new Array( 303.0000,  38.3500, "Ou 4 (Giant Squid)", 14.5 ), new Array( 322.4958,  12.1667, "Pease 1", 14.5 ),
      new Array( 353.9750,  30.4667, "Jones 1", 15.1 )
   );
   addEmbeddedListToCandidates( PLANETARY_NEBULAE_CATALOG, win, w, h, pCenter, radiusDeg, candidates, false, -4.5 );
   var ARP_CATALOG = new Array(
      new Array(  35.3742,  39.3761, "Arp 273 (UGC 1810/1813 - Rose)", 13.4 ),
      new Array(  47.8283,   1.3147, "Arp 147 (IC 298 Ring)", 14.5 ),
      new Array( 165.9750,  40.8500, "Arp 148 (Mayall's Object)", 14.5 ),
      new Array( 171.6000,  53.8500, "Arp 105 (The Guitar)", 14.2 ),
      new Array( 199.1333, -15.4250, "Arp 240 (NGC 5257/5258)", 12.9 ),
      new Array( 205.5417,  55.6667, "Arp 84 (NGC 5394/5395)", 12.1 ),
      new Array( 218.2500,  -3.6500, "Arp 295", 13.5 ),
      new Array( 256.2500,  -4.2000, "Arp 220 (IC 4553)", 13.9 ),
      new Array( 308.7167,  60.1539, "Arp 26 (NGC 6946)", 9.6 ),
      new Array( 339.0000,  33.9667, "Arp 319 (Stephan's Quintet)", 13.2 )
   );
   addEmbeddedListToCandidates( ARP_CATALOG, win, w, h, pCenter, radiusDeg, candidates, false, -4.2 );
   candidates.sort( function( a, b ) { return a.mag - b.mag; } );
   for ( var i = 0; i < candidates.length && encontrados.length < 50; ++i )
   {
      var cand = candidates[i];
      var tooClose = false;
      for ( var m = 0; m < encontrados.length; ++m )
      {
         var dx = encontrados[m].x - cand.x;
         var dy = encontrados[m].y - cand.y;
         if ( ( dx * dx + dy * dy ) < 324 )
         {
            tooClose = true;
            break;
         }
      }
      if ( !tooClose )
         encontrados.push( cand );
   }
   Console.noteln( "DeepSky Finder [" + view.id + "]: Loaded top " + encontrados.length + " brightest objects (max 50)." );
   return encontrados;
}
function buscarEstrellasEnVista( view )
{
   var encontrados = new Array();
   if ( view == null || view.isNull )
      return encontrados;
   var win = view.window;
   var img = view.image;
   var w = img.width;
   var h = img.height;
   var pCenter = null;
   try { pCenter = win.imageToCelestial( new Point( w * 0.5, h * 0.5 ) ); }
   catch ( e ) { pCenter = null; }
   if ( pCenter == null || isNaN( pCenter.x ) || isNaN( pCenter.y ) )
   {
      Console.warningln( "Stars Finder: View '" + view.id + "' has NO astrometric solution (WCS). Run ImageSolver first." );
      return encontrados;
   }
   var radiusDeg = calcularRadioCampoDeg( win, w, h, pCenter );
   var candidates = new Array();
   var scriptDir     = File.extractDrive( #__FILE__ ) + File.extractDirectory( #__FILE__ );
   var astrometryDir = resolveAstrometryDir( scriptDir );
   var WOLF_RAYET_CATALOG = new Array(
      new Array(  10.8667,  64.7500, "WR 1 (HD 4004)", 10.5 ), new Array(  38.5833,  61.4333, "WR 2 (HD 6327)", 11.3 ),
      new Array(  40.2500,  56.7167, "WR 3 (HD 9974)", 10.7 ), new Array(  40.3000,  56.7333, "WR 4 (HD 16523)", 10.6 ),
      new Array(  43.0500,  56.9167, "WR 5 (HD 17638)", 11.1 ), new Array( 103.5500, -23.9283, "WR 6 (EZ CMa)", 6.9 ),
      new Array( 109.6042, -13.2578, "WR 7 (HD 56925)", 11.4 ), new Array( 110.0250, -21.9000, "WR 8 (HD 62910)", 10.5 ),
      new Array( 122.4000, -47.3367, "WR 11 (Gamma2 Vel)", 1.8 ), new Array( 133.6833, -47.6000, "WR 14 (HD 76536)", 9.4 ),
      new Array( 157.8250, -58.1167, "WR 18 (HD 89358)", 11.1 ), new Array( 160.3208, -58.7333, "WR 22 (HD 92740)", 6.4 ),
      new Array( 161.0458, -59.7200, "WR 24 (HD 93131)", 6.5 ), new Array( 161.0417, -59.7203, "WR 25 (HD 93162)", 8.8 ),
      new Array( 166.5500, -60.3833, "WR 40 (HD 96548)", 7.8 ), new Array( 198.2000, -62.5833, "WR 48 (Theta Mus)", 5.7 ),
      new Array( 253.0833, -41.8167, "WR 79 (HD 152270)", 6.6 ), new Array( 272.6000, -21.2583, "WR 111 (HD 165763)", 7.8 ),
      new Array( 273.3833, -18.9833, "WR 113 (CV Ser)", 9.4 ), new Array( 301.4875,  35.7883, "WR 133 (HD 190918)", 6.8 ),
      new Array( 302.5592,  36.1764, "WR 134 (HD 191765)", 8.1 ), new Array( 302.9717,  36.1972, "WR 135 (HD 192103)", 8.4 ),
      new Array( 303.0271,  38.3550, "WR 136 (HD 192163)", 7.5 ), new Array( 303.6333,  36.6583, "WR 137 (HD 192641)", 8.1 ),
      new Array( 304.2500,  37.4222, "WR 138 (HD 193077)", 8.1 ), new Array( 304.8833,  38.7317, "WR 139 (V444 Cyg)", 8.0 ),
      new Array( 305.1167,  43.8544, "WR 140 (HD 193793)", 6.9 ), new Array( 305.4083,  36.9167, "WR 141 (HD 193928)", 10.1 ),
      new Array( 342.9000,  58.4167, "WR 155 (CQ Cep)", 8.9 ), new Array( 345.0333,  60.2000, "WR 156", 11.1 ),
      new Array( 352.4500,  60.0667, "WR 157 (HD 219460)", 9.9 ), new Array( 355.8750,  61.9333, "WR 158", 11.3 )
   );
   addEmbeddedListToCandidates( WOLF_RAYET_CATALOG, win, w, h, pCenter, radiusDeg, candidates, true, -10.0 );
   var namedCountBefore = candidates.length;
   if ( astrometryDir.length > 0 )
   {
      var namedPath = joinPath( astrometryDir, "NamedStars.csv" );
      if ( File.exists( namedPath ) )
         parseAdPCsvCatalog( namedPath, win, w, h, pCenter, radiusDeg, candidates, true, true );
   }
   for ( var nIdx = namedCountBefore; nIdx < candidates.length; ++nIdx )
      candidates[nIdx].mag -= 5.0;
   if ( typeof Gaia !== "undefined" )
   {
      var maxMag = ( radiusDeg > 2.5 ) ? 10.5 : ( radiusDeg > 0.8 ? 12.5 : 14.5 );
      try
      {
         var P = new Gaia;
         P.command = "search";
         P.centerRA = pCenter.x;
         P.centerDec = pCenter.y;
         P.radius = radiusDeg;
         P.magnitudeLow = -1.5;
         P.magnitudeHigh = maxMag;
         P.sourceLimit = 4000;
         P.sortBy = ( Gaia.prototype.SortBy_G !== undefined ) ? Gaia.prototype.SortBy_G : 1;
         P.generateTextOutput = false;
         P.generateBinaryOutput = false;
         P.verbosity = 0;
         if ( P.executeGlobal() && P.sources && P.sources.length > 0 )
         {
            for ( var i = 0; i < P.sources.length && i < 200; ++i )
            {
               var row = P.sources[i];
               if ( !row || row.length < 6 )
                  continue;
               var sRa  = row[0];
               var sDec = row[1];
               var sMag = row[5];
               if ( isNaN( sRa ) || isNaN( sDec ) || isNaN( sMag ) )
                  continue;
               var gPt = safeCelestialToImage( win, sRa, sDec );
               if ( gPt != null && gPt.x >= 25 && gPt.x <= w - 25 && gPt.y >= 25 && gPt.y <= h - 25 )
               {
                  candidates.push( {
                     x: Math.round( gPt.x ),
                     y: Math.round( gPt.y ),
                     name: "mag " + sMag.toFixed( 1 ),
                     mag: sMag,
                     isStar: true,
                     visible: true
                  } );
               }
            }
         }
      }
      catch ( e )
      {
         Console.warningln( "Local Gaia query error: " + e.message );
      }
   }
   candidates.sort( function( a, b ) { return a.mag - b.mag; } );
   for ( var k = 0; k < candidates.length && encontrados.length < 50; ++k )
   {
      var st = candidates[k];
      var tooClose = false;
      for ( var m = 0; m < encontrados.length; ++m )
      {
         var dx = encontrados[m].x - st.x;
         var dy = encontrados[m].y - st.y;
         if ( ( dx * dx + dy * dy ) < 324 )
         {
            tooClose = true;
            break;
         }
      }
      if ( !tooClose )
         encontrados.push( st );
   }
   Console.noteln( "Stars Finder [" + view.id + "]: Loaded top " + encontrados.length + " brightest stars (max 50)." );
   return encontrados;
}
function rectsOverlap( a, b, pad )
{
   return !( a.x1 + pad < b.x0 || a.x0 - pad > b.x1 || a.y1 + pad < b.y0 || a.y0 - pad > b.y1 );
}
function renderObjectsAnnotationBitmap( imgW, imgH, objetos, fontFam, objColor )
{
   if ( objetos == null || objetos.length == 0 )
      return null;
   var bmp = new Bitmap( imgW, imgH );
   bmp.fill( 0x00000000 );
   var fontSize = Math.max( 12, Math.round( Math.min( imgW, imgH ) / 110 ) );
   var f = crearFuente( fontFam, fontSize, false, false );
   var radius = Math.max( 10, Math.round( fontSize * 0.9 ) );
   var g = new VectorGraphics( bmp );
   g.antialiasing = true;
   g.textAntialiasing = true;
   g.font = f;
   var occupiedBoxes = new Array();
   for ( var i = 0; i < objetos.length; ++i )
   {
      var o = objetos[i];
      occupiedBoxes.push( {
         x0: o.x - radius - 4,
         y0: o.y - radius - 4,
         x1: o.x + radius + 4,
         y1: o.y + radius + 4
      } );
   }
   var angles = new Array(
      0, -0.45, 0.45, -0.9, 0.9, -1.35, 1.35, 3.1416,
      -2.69, 2.69, -2.24, 2.24, -1.79, 1.79, -0.22, 0.22
   );
   for ( var i = 0; i < objetos.length; ++i )
   {
      var obj = objetos[i];
      var cx = obj.x;
      var cy = obj.y;
      var textW = f.width( obj.name );
      var bestTx = cx + radius + 8;
      var bestTy = cy + Math.round( f.ascent * 0.35 );
      var bestEndX = bestTx;
      var bestEndY = cy;
      var needsLeader = false;
      var placed = false;
      for ( var distStep = 0; distStep <= 16 && !placed; ++distStep )
      {
         var extraLen = distStep * Math.max( 18, Math.round( fontSize * 1.4 ) );
         var dist = radius + 8 + extraLen;
         for ( var aIdx = 0; aIdx < angles.length; ++aIdx )
         {
            var ang = angles[aIdx];
            var endX = Math.round( cx + Math.cos( ang ) * dist );
            var endY = Math.round( cy + Math.sin( ang ) * dist );
            var isLeft = ( Math.cos( ang ) < -0.2 );
            var tx = isLeft ? ( endX - textW - 4 ) : ( endX + 4 );
            var ty = endY + Math.round( f.ascent * 0.35 );
            var candBox = {
               x0: tx - 3,
               y0: ty - f.ascent - 2,
               x1: tx + textW + 3,
               y1: ty + f.descent + 2
            };
            if ( candBox.x0 < 8 || candBox.x1 > imgW - 8 || candBox.y0 < 8 || candBox.y1 > imgH - 8 )
               continue;
            var collision = false;
            for ( var b = 0; b < occupiedBoxes.length; ++b )
            {
               if ( rectsOverlap( candBox, occupiedBoxes[b], 4 ) )
               {
                  collision = true;
                  break;
               }
            }
            if ( !collision )
            {
               bestTx = tx;
               bestTy = ty;
               bestEndX = endX;
               bestEndY = endY;
               needsLeader = ( distStep > 0 || Math.abs( ang ) > 0.01 );
               occupiedBoxes.push( candBox );
               placed = true;
               break;
            }
         }
      }
      if ( !placed )
      {
         bestTx = Math.max( 10, Math.min( imgW - textW - 10, cx + radius + 8 ) );
         bestTy = Math.max( f.ascent + 6, Math.min( imgH - f.descent - 6, cy + Math.round( f.ascent * 0.35 ) ) );
         needsLeader = false;
      }
      var baseCol = ( objColor !== undefined && objColor != null ) ? objColor : ( obj.isStar ? 0xFFFFE082 : 0xFF7CE8FF );
      var mainColor = Color.setAlpha( baseCol, 230 );
      g.pen = new Pen( 0xB0000000, 2.5 );
      g.drawEllipse( cx - radius + 1, cy - radius + 1, cx + radius + 1, cy + radius + 1 );
      if ( needsLeader )
      {
         var dirX = bestEndX - cx;
         var dirY = bestEndY - cy;
         var len = Math.sqrt( dirX * dirX + dirY * dirY );
         if ( len > radius )
         {
            var startX = Math.round( cx + ( dirX / len ) * radius );
            var startY = Math.round( cy + ( dirY / len ) * radius );
            g.drawLine( startX + 1, startY + 1, bestEndX + 1, bestEndY + 1 );
         }
      }
      g.drawText( bestTx + 1, bestTy + 1, obj.name );
      g.pen = new Pen( mainColor, 1.5 );
      g.drawEllipse( cx - radius, cy - radius, cx + radius, cy + radius );
      g.drawLine( cx - radius - 5, cy, cx - radius + 3, cy );
      g.drawLine( cx + radius - 3, cy, cx + radius + 5, cy );
      g.drawLine( cx, cy - radius - 5, cx, cy - radius + 3 );
      g.drawLine( cx, cy + radius - 3, cx, cy + radius + 5 );
      if ( needsLeader )
      {
         var dirX = bestEndX - cx;
         var dirY = bestEndY - cy;
         var len = Math.sqrt( dirX * dirX + dirY * dirY );
         if ( len > radius )
         {
            var startX = Math.round( cx + ( dirX / len ) * radius );
            var startY = Math.round( cy + ( dirY / len ) * radius );
            g.drawLine( startX, startY, bestEndX, bestEndY );
         }
      }
      g.drawText( bestTx, bestTy, obj.name );
   }
   g.end();
   var tmpPng = joinPath( File.systemTempDirectory, "pi_obj_ovl_" + Date.now() + ".png" );
   bmp.save( tmpPng );
   var cleanBmp = new Bitmap( tmpPng );
   try { File.remove( tmpPng ); } catch ( e ) {}
   return cleanBmp;
}
function FirmaDialog( initialTargetView, headless )
{
   this.__base__ = Dialog;
   this.__base__();
   aplicarFuenteUI( this, UI_FONT_PT, false, false );
   var self = this;
   this.isHeadless = !!headless;
   this.targetView = new View;
   if ( initialTargetView && !initialTargetView.isNull )
      this.targetView = initialTargetView;
   else if ( ImageWindow.activeWindow != null )
      this.targetView = ImageWindow.activeWindow.currentView;
   this.opacidadMarco = rInt( "opacM", 100 );
   this.edgeSmooth    = rInt( "edgeSmooth", 50 );
   this.lineSpacing   = rInt( "lineSpacing", 6 );
   this.grosorMarco   = rInt( "grosor", 2 );
   this.colorMarco    = rU32( "colM", 0xFFFFFFFF );
   this.margenH       = rInt( "margH", 24 );
   this.margenV       = rInt( "margV", 38 );
   this.alineacion    = rInt( "alineacion", 0 );
   this.rotacion      = rInt( "rotacion", 0 );
   if ( this.rotacion < 0 || this.rotacion > 2 )
      this.rotacion = 0;
   this.posX          = rInt( "posX", 40 );
   this.posY          = rInt( "posY", 40 );
   this.syncOpacity   = rBol( "syncOpacity", false );
   this.isSyncingOp   = false;
   this.showDeepSky     = false;
   this.showStars       = false;
   this.objectsColor    = rU32( "objCol", 0xFF7CE8FF );
   this.cachedDeepSky   = null;
   this.cachedStars     = null;
   this.detectedObjects = new Array();
   this.loadProgressPct = 0;
   this.loadProgressMsg = "";
   this.updatingTreeObjects = false;
   this.lastNodeUpdatedTime = 0;
   this.lastNodeUpdatedIdx  = -1;
   this.logoPath       = rStr( "logoPath", "" );
   this.logoSrcBmp     = null;
   this.logoPreviewBmp = null;
   this.logoOpacity    = rInt( "logoOpac", 100 );
   this.logoScale      = rInt( "logoScale", 100 );
   this.logoPosX       = rInt( "logoPosX", 40 );
   this.logoPosY       = rInt( "logoPosY", 220 );
   this.previewBmp          = null;
   this.viewBmp             = null;
   this.cachedCleanViewBmp  = null;
   this.cachedObjOverlayBmp = null;
   this.zoomFactor          = 1.0;
   this.fitZoom             = true;
   this.panX                = 0;
   this.panY                = 0;
   this.dragMode            = 0;
   this.dragStartX          = 0;
   this.dragStartY          = 0;
   this.origPosX            = 0;
   this.origPosY            = 0;
   this.origPanX            = 0;
   this.origPanY            = 0;
   this.hCol2               = null;
   this.hCol3               = null;
   this.gLinRef             = null;
   this.btnAddRef           = null;
   this.fuentes = obtenerFuentesSO();
   var defFam = this.fuentes[0];
   var preferidas = new Array(
      "Josefin Sans", "Roboto", "Montserrat", "Segoe UI", "San Francisco",
      "Helvetica Neue", "DejaVu Sans", "Liberation Sans", "Arial", "Helvetica"
   );
   for ( var p = 0; p < preferidas.length; ++p )
   {
      if ( this.fuentes.indexOf( preferidas[p] ) >= 0 )
      {
         defFam = preferidas[p];
         break;
      }
   }
   this.defFontFamily = defFam;
   this.cargarImagenDesdeRuta = function( path )
   {
      if ( !path || path.trim().length == 0 || !File.exists( path ) )
      {
         self.logoPath = "";
         self.logoSrcBmp = null;
         self.logoPreviewBmp = null;
         if ( self.lblLogoFile != null )
            self.lblLogoFile.text = "No image loaded";
         return false;
      }
      try
      {
         var bmp = new Bitmap( path );
         if ( bmp.isNull || bmp.width <= 0 || bmp.height <= 0 )
            throw new Error( "Invalid image" );
         self.logoPath = path;
         self.logoSrcBmp = bmp;
         if ( self.lblLogoFile != null )
            self.lblLogoFile.text = File.extractName( path ) + " (" + bmp.width + "x" + bmp.height + ")";
         return true;
      }
      catch ( e )
      {
         self.logoPath = "";
         self.logoSrcBmp = null;
         self.logoPreviewBmp = null;
         if ( self.lblLogoFile != null )
            self.lblLogoFile.text = "Error loading image";
         return false;
      }
   };
   this.prepararFondoVista = function()
   {
      self.cachedCleanViewBmp = null;
      self.cachedObjOverlayBmp = null;
      self.cachedDeepSky = null;
      self.cachedStars = null;
      self.detectedObjects = new Array();
      self.showDeepSky = false;
      self.showStars = false;
      if ( self.actualizarEstiloBotonesObj != null )
         self.actualizarEstiloBotonesObj();
      if ( self.actualizarComboObjetos != null )
         self.actualizarComboObjetos();
      if ( self.targetView == null || self.targetView.isNull )
      {
         self.viewBmp = null;
         return;
      }
      self.fitZoom = true;
      self.actualizarPreview();
   };
   this.obtenerObjetoConfig = function()
   {
      var lineas = new Array();
      for ( var i = 0; i < self.rows.length; ++i )
      {
         var r = self.rows[i];
         lineas.push( {
            texto: r.ed.text, fuente: r.fam, tamano: r.tam,
            opacidad: Math.round( r.op.value ), negrita: r.neg, cursiva: r.cur, color: r.col
         } );
      }
      return {
         opacidadMarco: Math.round( self.opacidadMarco ), edgeSmooth: Math.round( self.edgeSmooth ),
         lineSpacing: Math.round( self.lineSpacing ), syncOpacity: self.syncOpacity,
         grosorMarco: self.grosorMarco, colorMarco: self.colorMarco,
         margenH: self.margenH, margenV: self.margenV, alineacion: self.alineacion,
         rotacion: self.rotacion, posX: self.posX, posY: self.posY, objectsColor: self.objectsColor,
         showDeepSky: self.showDeepSky, showStars: self.showStars,
         logoPath: self.logoPath, logoOpacity: Math.round( self.logoOpacity ),
         logoScale: Math.round( self.logoScale ), logoPosX: self.logoPosX, logoPosY: self.logoPosY,
         lineas: lineas
      };
   };
   this.guardarAjustes = function()
   {
      var cfg = self.obtenerObjetoConfig();
      Settings.write( PREF + "opacM", DataType_Int32, cfg.opacidadMarco );
      Settings.write( PREF + "edgeSmooth", DataType_Int32, cfg.edgeSmooth );
      Settings.write( PREF + "lineSpacing", DataType_Int32, cfg.lineSpacing );
      Settings.write( PREF + "syncOpacity", DataType_Boolean, cfg.syncOpacity );
      Settings.write( PREF + "grosor", DataType_Int32, cfg.grosorMarco );
      Settings.write( PREF + "colM", DataType_UInt32, cfg.colorMarco );
      Settings.write( PREF + "margH", DataType_Int32, cfg.margenH );
      Settings.write( PREF + "margV", DataType_Int32, cfg.margenV );
      Settings.write( PREF + "alineacion", DataType_Int32, cfg.alineacion );
      Settings.write( PREF + "rotacion", DataType_Int32, cfg.rotacion );
      Settings.write( PREF + "posX", DataType_Int32, cfg.posX );
      Settings.write( PREF + "posY", DataType_Int32, cfg.posY );
      Settings.write( PREF + "objCol", DataType_UInt32, cfg.objectsColor );
      Settings.write( PREF + "logoPath", DataType_String, cfg.logoPath );
      Settings.write( PREF + "logoOpac", DataType_Int32, cfg.logoOpacity );
      Settings.write( PREF + "logoScale", DataType_Int32, cfg.logoScale );
      Settings.write( PREF + "logoPosX", DataType_Int32, cfg.logoPosX );
      Settings.write( PREF + "logoPosY", DataType_Int32, cfg.logoPosY );
      Settings.write( PREF + "numRows", DataType_Int32, cfg.lineas.length );
      for ( var i = 0; i < cfg.lineas.length; ++i )
      {
         var ln = cfg.lineas[i];
         Settings.write( PREF + "txt_" + i, DataType_String, ln.texto );
         Settings.write( PREF + "fam_" + i, DataType_String, ln.fuente );
         Settings.write( PREF + "tam_" + i, DataType_Int32, ln.tamano );
         Settings.write( PREF + "opa_" + i, DataType_Int32, ln.opacidad );
         Settings.write( PREF + "neg_" + i, DataType_Boolean, ln.negrita );
         Settings.write( PREF + "cur_" + i, DataType_Boolean, ln.cursiva );
         Settings.write( PREF + "col_" + i, DataType_UInt32, ln.color );
      }
   };
   this.aplicarObjetoConfig = function( cfg, skipPreview )
   {
      if ( cfg == null )
         return;
      if ( cfg.opacidadMarco !== undefined ) { self.opacidadMarco = cfg.opacidadMarco; self.opM.setValue( self.opacidadMarco ); }
      if ( cfg.edgeSmooth !== undefined )    { self.edgeSmooth = cfg.edgeSmooth; self.ncSmooth.setValue( self.edgeSmooth ); }
      if ( cfg.lineSpacing !== undefined )   { self.lineSpacing = cfg.lineSpacing; self.ncLineSpacing.setValue( self.lineSpacing ); }
      if ( cfg.syncOpacity !== undefined )   { self.syncOpacity = cfg.syncOpacity; self.chkSyncOp.checked = self.syncOpacity; }
      if ( cfg.grosorMarco !== undefined )   { self.grosorMarco = cfg.grosorMarco; self.spG.value = self.grosorMarco; }
      if ( cfg.colorMarco !== undefined )
      {
         self.colorMarco = cfg.colorMarco;
         self.cbC.setCurrentColor( self.colorMarco );
         self.cbC.setFixedWidth( calcColorComboWidth( self.cbC, 92 ) );
      }
      if ( cfg.objectsColor !== undefined )
      {
         self.objectsColor = cfg.objectsColor;
         if ( self.cbObjColor != null )
         {
            self.cbObjColor.setCurrentColor( self.objectsColor );
            self.cbObjColor.setFixedWidth( calcColorComboWidth( self.cbObjColor, 92 ) );
         }
         self.cachedObjOverlayBmp = null;
      }
      if ( cfg.margenH !== undefined )       { self.margenH = cfg.margenH; self.spH.value = self.margenH; }
      if ( cfg.margenV !== undefined )       { self.margenV = cfg.margenV; self.spV.value = self.margenV; }
      if ( cfg.alineacion !== undefined )    { self.alineacion = cfg.alineacion; self.cbAli.currentItem = self.alineacion; }
      if ( cfg.rotacion !== undefined )
      {
         var rVal = ( cfg.rotacion >= 0 && cfg.rotacion <= 2 ) ? cfg.rotacion : 0;
         self.rotacion = rVal;
         if ( self.cbRot != null )
            self.cbRot.currentItem = rVal;
      }
      if ( cfg.posX !== undefined )          self.posX = cfg.posX;
      if ( cfg.posY !== undefined )          self.posY = cfg.posY;
      if ( cfg.logoOpacity !== undefined )   { self.logoOpacity = cfg.logoOpacity; self.ncLogoOp.setValue( self.logoOpacity ); }
      if ( cfg.logoScale !== undefined )     { self.logoScale = cfg.logoScale; self.ncLogoScale.setValue( self.logoScale ); }
      if ( cfg.logoPosX !== undefined )      self.logoPosX = cfg.logoPosX;
      if ( cfg.logoPosY !== undefined )      self.logoPosY = cfg.logoPosY;
      if ( cfg.logoPath !== undefined )      self.cargarImagenDesdeRuta( cfg.logoPath );
      if ( cfg.lineas && cfg.lineas.length > 0 )
      {
         while ( self.rows.length > 0 )
         {
            var last = self.rows.pop();
            self.linListSizer.remove( last.cont );
            last.cont.hide();
         }
         var maxLines = Math.min( 10, cfg.lineas.length );
         for ( var i = 0; i < maxLines; ++i )
         {
            var ln = cfg.lineas[i];
            self.agregarLinea(
               ln.texto !== undefined ? ln.texto : "",
               ln.fuente !== undefined ? ln.fuente : defFam,
               ln.tamano !== undefined ? ln.tamano : 26,
               ln.negrita !== undefined ? ln.negrita : false,
               ln.cursiva !== undefined ? ln.cursiva : false,
               ln.color !== undefined ? ln.color : 0xFFFFFFFF,
               ln.opacidad !== undefined ? ln.opacidad : 100
            );
         }
         if ( self.actualizarEstadoBotonesLineas != null )
            self.actualizarEstadoBotonesLineas();
      }
      if ( cfg.showDeepSky !== undefined )
         self.showDeepSky = !!cfg.showDeepSky;
      if ( cfg.showStars !== undefined )
         self.showStars = !!cfg.showStars;
      self.guardarAjustes();
      if ( !skipPreview )
      {
         if ( self.actualizarEstiloBotonesObj != null )
            self.actualizarEstiloBotonesObj();
         if ( self.showDeepSky || self.showStars )
            self.reconstruirListaObjetos();
         else
            self.actualizarPreview();
      }
   };
   this.setLoadingProgress = function( pct, msg )
   {
      if ( self.isHeadless || self.progressBarCtrl == null )
         return;
      if ( pct < 0 )
      {
         self.progressBarCtrl.visible = false;
      }
      else
      {
         self.loadProgressPct = Math.max( 0, Math.min( 100, pct ) );
         self.loadProgressMsg = msg || "Loading objects...";
         self.progressBarCtrl.visible = true;
         self.progressBarCtrl.repaint();
      }
      processEvents();
   };
   this.reconstruirListaObjetos = function()
   {
      var lista = new Array();
      if ( self.showDeepSky )
      {
         if ( self.cachedDeepSky == null )
         {
            self.setLoadingProgress( 15, "Loading Messier, NGC-IC, Sharpless, Abell, Arp & Melotte catalogs..." );
            self.cachedDeepSky = buscarDeepSkyEnVista( self.targetView );
            self.setLoadingProgress( 65, "Sorting top 50 brightest Deep-Sky objects..." );
         }
      }
      if ( self.showStars )
      {
         if ( self.cachedStars == null )
         {
            self.setLoadingProgress( 30, "Querying Wolf-Rayet, Named Stars & Local Gaia DR3..." );
            self.cachedStars = buscarEstrellasEnVista( self.targetView );
            self.setLoadingProgress( 75, "Sorting top 50 brightest stars..." );
         }
      }
      if ( self.showDeepSky && self.cachedDeepSky != null )
      {
         for ( var i = 0; i < self.cachedDeepSky.length && i < 50; ++i )
         {
            if ( self.cachedDeepSky[i].visible === undefined )
               self.cachedDeepSky[i].visible = true;
            lista.push( self.cachedDeepSky[i] );
         }
      }
      if ( self.showStars && self.cachedStars != null )
      {
         var addedStars = 0;
         for ( var j = 0; j < self.cachedStars.length && addedStars < 50; ++j )
         {
            var st = self.cachedStars[j];
            if ( st.visible === undefined )
               st.visible = true;
            var tooClose = false;
            for ( var m = 0; m < lista.length; ++m )
            {
               var dx = lista[m].x - st.x;
               var dy = lista[m].y - st.y;
               if ( ( dx * dx + dy * dy ) < 256 )
               {
                  tooClose = true;
                  break;
               }
            }
            if ( !tooClose )
            {
               lista.push( st );
               ++addedStars;
            }
         }
      }
      self.detectedObjects = lista;
      self.cachedObjOverlayBmp = null;
      if ( !self.isHeadless )
      {
         if ( ( self.showDeepSky || self.showStars ) && lista.length > 0 )
            self.setLoadingProgress( 92, "Computing non-overlapping leader lines..." );
         if ( self.actualizarComboObjetos != null )
            self.actualizarComboObjetos();
         self.actualizarPreview();
         self.setLoadingProgress( -1, "" );
      }
   };
   this.obtenerObjetosVisibles = function()
   {
      var vis = new Array();
      if ( self.detectedObjects == null )
         return vis;
      for ( var i = 0; i < self.detectedObjects.length; ++i )
      {
         if ( self.detectedObjects[i].visible !== false )
            vis.push( self.detectedObjects[i] );
      }
      return vis;
   };
   this.refrescarSoloObjetos = function()
   {
      if ( self.isHeadless )
         return;
      self.cachedObjOverlayBmp = null;
      var visObjs = self.obtenerObjetosVisibles();
      if ( self.targetView != null && !self.targetView.isNull && ( self.showDeepSky || self.showStars ) && visObjs.length > 0 )
         self.cachedObjOverlayBmp = renderObjectsAnnotationBitmap( self.targetView.image.width, self.targetView.image.height, visObjs, self.defFontFamily, self.objectsColor );
      else
         self.cachedObjOverlayBmp = null;
      var visCount = visObjs.length;
      var zPct = Math.round( self.zoomFactor * 100 );
      self.lblInfoPrev.text = "Zoom: " + zPct + "% | Pos: (" + self.posX + "," + self.posY + ") | Objects: " + visCount + "/" + self.detectedObjects.length;
      self.previewCtrl.repaint();
   };
   this.actualizarPreview = function()
   {
      if ( self.isHeadless )
         return;
      self.previewBmp = renderBitmap( self );
      self.logoPreviewBmp = buildOverlayBitmap( self.logoSrcBmp, self.logoOpacity, self.logoScale );
      if ( self.targetView != null && !self.targetView.isNull )
      {
         if ( self.cachedCleanViewBmp == null )
            self.cachedCleanViewBmp = self.targetView.image.render();
         self.viewBmp = self.cachedCleanViewBmp;
         var visObjs = self.obtenerObjetosVisibles();
         if ( ( self.showDeepSky || self.showStars ) && visObjs.length > 0 )
         {
            if ( self.cachedObjOverlayBmp == null )
               self.cachedObjOverlayBmp = renderObjectsAnnotationBitmap( self.targetView.image.width, self.targetView.image.height, visObjs, self.defFontFamily, self.objectsColor );
         }
         else
         {
            self.cachedObjOverlayBmp = null;
         }
      }
      else
      {
         self.viewBmp = null;
         self.cachedObjOverlayBmp = null;
      }
      var visCount = self.obtenerObjetosVisibles().length;
      var zPct = Math.round( self.zoomFactor * 100 );
      var objTag = " | Objects: " + visCount + "/" + self.detectedObjects.length;
      if ( self.previewBmp != null )
         self.lblInfoPrev.text = "Zoom: " + zPct + "% | Pos: (" + self.posX + "," + self.posY + ")" + objTag;
      else
         self.lblInfoPrev.text = "Zoom: " + zPct + "%" + objTag;
      self.previewCtrl.repaint();
   };
   this.moverA = function( pos )
   {
      if ( self.targetView == null || self.targetView.isNull )
         return;
      var bmp = renderBitmap( self );
      var bw = bmp != null ? bmp.width : 100;
      var bh = bmp != null ? bmp.height : 50;
      var iw = self.targetView.image.width;
      var ih = self.targetView.image.height;
      var m = 40;
      var cx = Math.max( 0, Math.round( ( iw - bw ) / 2 ) );
      var cy = Math.max( 0, Math.round( ( ih - bh ) / 2 ) );
      if ( pos == "TL" ) { self.posX = m; self.posY = m; }
      if ( pos == "TC" ) { self.posX = cx; self.posY = m; }
      if ( pos == "TR" ) { self.posX = Math.max( 0, iw - bw - m ); self.posY = m; }
      if ( pos == "ML" ) { self.posX = m; self.posY = cy; }
      if ( pos == "MR" ) { self.posX = Math.max( 0, iw - bw - m ); self.posY = cy; }
      if ( pos == "BL" ) { self.posX = m; self.posY = Math.max( 0, ih - bh - m ); }
      if ( pos == "BC" ) { self.posX = cx; self.posY = Math.max( 0, ih - bh - m ); }
      if ( pos == "BR" ) { self.posX = Math.max( 0, iw - bw - m ); self.posY = Math.max( 0, ih - bh - m ); }
      if ( pos == "C" )  { self.posX = cx; self.posY = cy; }
      var visCount = self.obtenerObjetosVisibles().length;
      self.lblInfoPrev.text = "Zoom: " + Math.round( self.zoomFactor * 100 ) + "% | Pos: (" + self.posX + "," + self.posY + ") | Objects: " + visCount + "/" + self.detectedObjects.length;
      self.previewCtrl.repaint();
   };
   this.ajustarZoom = function( factor, cx, cy )
   {
      if ( self.viewBmp == null )
         return;
      var oldZ = self.zoomFactor;
      self.fitZoom = false;
      self.zoomFactor = Math.max( 0.05, Math.min( 8.0, factor ) );
      if ( cx !== undefined && cy !== undefined )
      {
         var imgX = ( cx - self.panX ) / oldZ;
         var imgY = ( cy - self.panY ) / oldZ;
         self.panX = Math.round( cx - imgX * self.zoomFactor );
         self.panY = Math.round( cy - imgY * self.zoomFactor );
      }
      var visCount = self.obtenerObjetosVisibles().length;
      self.lblInfoPrev.text = "Zoom: " + Math.round( self.zoomFactor * 100 ) + "% | Pos: (" + self.posX + "," + self.posY + ") | Objects: " + visCount + "/" + self.detectedObjects.length;
      self.previewCtrl.repaint();
   };
   this.scrollBox = new ScrollBox( this );
   this.scrollBox.autoHorizontalScrollBar = false;
   this.scrollBox.autoVerticalScrollBar = false;
   this.scrollBox.horizontalScrollBarVisible = false;
   this.scrollBox.verticalScrollBarVisible = false;
   this.scrollBox.onMouseWheel = function() {};
   this.scrollBox.onVerticalScrollPosUpdated = function( pos )
   {
      if ( pos !== 0 )
         self.scrollBox.verticalScrollPosition = 0;
   };
   this.scrollBox.setMinSize( 615, 180 );
   this.rows = new Array();
   this.linListCont = new Control( this.scrollBox.viewport );
   this.linListSizer = new VerticalSizer;
   this.linListSizer.margin = 0;
   this.linListSizer.spacing = 4;
   this.linListCont.sizer = this.linListSizer;
   this.sLin = new VerticalSizer;
   this.sLin.margin = 3;
   this.sLin.spacing = 0;
   this.sLin.add( this.linListCont );
   this.sLin.addStretch();
   this.scrollBox.viewport.sizer = this.sLin;
   this.formatoBotonFuente = function( r )
   {
      var est = "";
      if ( r.neg ) est += " B";
      if ( r.cur ) est += " I";
      return r.fam + ", " + r.tam + "pt" + est;
   };
   var ROW_PAD_LEFT  = 2;
   var COL1_LBL_W    = 24;
   var COL1_EDIT_W   = 140;
   var COL2_FONT_W   = 155;
   var COL3_COLOR_W  = 96;
   this.actualizarAnchosColumnas = function()
   {
      var maxFontW = 155;
      var maxColorW = 96;
      for ( var i = 0; i < self.rows.length; ++i )
      {
         var btn = self.rows[i].btnFont;
         if ( btn != null )
         {
            btn.adjustToContents();
            var fw = Math.max( btn.width + 6, btn.font.width( btn.text ) + 26 );
            fw = Math.min( 220, fw );
            if ( fw > maxFontW )
               maxFontW = fw;
         }
         var cb = self.rows[i].cbCol;
         if ( cb != null )
         {
            var cw = Math.min( 122, calcColorComboWidth( cb, 96 ) );
            if ( cw > maxColorW )
               maxColorW = cw;
         }
      }
      COL2_FONT_W = maxFontW;
      COL3_COLOR_W = maxColorW;
      var totalH = 0;
      for ( var i = 0; i < self.rows.length; ++i )
      {
         if ( self.rows[i].btnFont != null )
         {
            self.rows[i].btnFont.setMinWidth( COL2_FONT_W );
            self.rows[i].btnFont.setFixedWidth( COL2_FONT_W );
         }
         if ( self.rows[i].cbCol != null )
         {
            self.rows[i].cbCol.setMinWidth( COL3_COLOR_W );
            self.rows[i].cbCol.setFixedWidth( COL3_COLOR_W );
         }
         self.rows[i].cont.adjustToContents();
         self.rows[i].cont.setFixedHeight( self.rows[i].cont.height );
         totalH += self.rows[i].cont.height;
         if ( i > 0 )
            totalH += self.linListSizer.spacing;
      }
      self.linListCont.adjustToContents();
      self.linListCont.setFixedHeight( Math.max( 1, totalH ) );
      self.scrollBox.viewport.adjustToContents();
      var boxMinH = Math.max( 180, totalH + 10 );
      self.scrollBox.setMinSize( 615, boxMinH );
      if ( self.gLinRef != null )
      {
         var btnH = ( self.btnAddRef != null && self.btnAddRef.height > 0 ) ? self.btnAddRef.height : 24;
         self.gLinRef.setMinHeight( boxMinH + btnH + 34 );
      }
      self.scrollBox.verticalScrollPosition = 0;
      if ( !self.isHeadless && self.sizer != null )
         self.adjustToContents();
   };
   this.aplicarFuenteL1ATodas = function()
   {
      if ( self.rows.length < 2 )
         return;
      var r0 = self.rows[0];
      for ( var i = 1; i < self.rows.length; ++i )
      {
         var ri = self.rows[i];
         ri.fam = r0.fam;
         ri.tam = r0.tam;
         ri.neg = r0.neg;
         ri.cur = r0.cur;
         if ( ri.btnFont != null )
            ri.btnFont.text = self.formatoBotonFuente( ri );
      }
      self.actualizarAnchosColumnas();
      self.actualizarPreview();
   };
   this.sincronizarOpacidadesSecundarias = function( val, sourceRow )
   {
      if ( self.isSyncingOp )
         return;
      self.isSyncingOp = true;
      for ( var i = 1; i < self.rows.length; ++i )
      {
         var ri = self.rows[i];
         if ( ri !== sourceRow )
         {
            if ( ri.slOp != null && ri.slOp.value != val )
               ri.slOp.value = val;
            if ( ri.op != null && ri.op.value != val )
               ri.op.value = val;
         }
      }
      self.isSyncingOp = false;
   };
   this.agregarLinea = function( txtInit, famInit, tamInit, negInit, curInit, colInit, opaInit )
   {
      if ( self.rows.length >= 10 )
         return;
      var idx = self.rows.length;
      var rowCont = new Frame( self.linListCont );
      rowCont.frameStyle = FrameStyle_Box;
      var cardSizer = new VerticalSizer;
      cardSizer.margin = 3;
      cardSizer.spacing = 2;
      var line1Sizer = new HorizontalSizer;
      line1Sizer.spacing = 4;
      var lb = lbl( rowCont, "L" + ( idx + 1 ) + ":", false );
      aplicarFuenteUI( lb, UI_FONT_PT, true, false );
      lb.styleSheet = "QLabel { font-size: 8pt; font-weight: bold; }";
      lb.setFixedWidth( COL1_LBL_W );
      var ed = new Edit( rowCont );
      aplicarFuenteUI( ed, UI_FONT_PT, false, false );
      ed.text = txtInit;
      ed.minWidth = COL1_EDIT_W;
      ed.onTextUpdated = function() { self.actualizarPreview(); };
      line1Sizer.add( lb );
      line1Sizer.add( ed, 100 );
      var rowObj = { cont: rowCont, ed: ed, fam: famInit, tam: tamInit, neg: negInit, cur: curInit, col: colInit, op: null, slOp: null, btnFont: null, cbCol: null };
      var line2Sizer = new HorizontalSizer;
      line2Sizer.spacing = 5;
      var lblFont = lbl( rowCont, "Font:", false );
      lblFont.setFixedWidth( lblFont.font.width( "Font:" ) + 6 );
      var btnFont = new PushButton( rowCont );
      aplicarFuentePequenaBoton( btnFont, false );
      btnFont.styleSheet = "QPushButton { font-size: 8pt; padding: 3px 7px; text-align: left; }";
      btnFont.text = self.formatoBotonFuente( rowObj );
      btnFont.setMinWidth( COL2_FONT_W );
      btnFont.setFixedWidth( COL2_FONT_W );
      btnFont.onClick = function()
      {
         var fd = new WinFontDialog( self.fuentes, rowObj.fam, rowObj.tam, rowObj.neg, rowObj.cur );
         if ( fd.execute() )
         {
            rowObj.fam = fd.selFam;
            rowObj.tam = fd.selTam;
            rowObj.neg = fd.selNeg;
            rowObj.cur = fd.selCur;
            btnFont.text = self.formatoBotonFuente( rowObj );
            self.actualizarAnchosColumnas();
            self.actualizarPreview();
         }
      };
      rowObj.btnFont = btnFont;
      var lblCol = lbl( rowCont, "Color:", false );
      lblCol.setFixedWidth( lblCol.font.width( "Color:" ) + 6 );
      var cbCol = new ColorComboBox( rowCont );
      aplicarFuenteUI( cbCol, UI_FONT_PT, false, false );
      cbCol.setCurrentColor( rowObj.col );
      cbCol.setMinWidth( COL3_COLOR_W );
      cbCol.setFixedWidth( COL3_COLOR_W );
      cbCol.onColorSelected = function( c )
      {
         rowObj.col = c;
         self.actualizarAnchosColumnas();
         self.actualizarPreview();
      };
      rowObj.cbCol = cbCol;
      var lblOp = lbl( rowCont, "Opacity %:", false );
      lblOp.setFixedWidth( lblOp.font.width( "Opacity %:" ) + 6 );
      var slOp = new Slider( rowCont );
      slOp.setRange( 0, 100 );
      slOp.value = opaInit;
      slOp.setFixedWidth( 50 );
      slOp.toolTip = "Opacity (0 - 100%)";
      var spOp = new SpinBox( rowCont );
      aplicarFuenteUI( spOp, UI_FONT_PT, false, false );
      spOp.minValue = 0;
      spOp.maxValue = 100;
      spOp.value = opaInit;
      spOp.setFixedWidth( 44 );
      spOp.toolTip = "Opacity (0 - 100%)";
      slOp.onValueUpdated = function( v )
      {
         if ( spOp.value != v )
            spOp.value = v;
         var firstRow = self.rows.length > 0 ? self.rows[0] : null;
         if ( self.syncOpacity && firstRow != null && rowObj !== firstRow )
            self.sincronizarOpacidadesSecundarias( v, rowObj );
         if ( !self.isSyncingOp )
            self.actualizarPreview();
      };
      spOp.onValueUpdated = function( v )
      {
         if ( slOp.value != v )
            slOp.value = v;
         var firstRow = self.rows.length > 0 ? self.rows[0] : null;
         if ( self.syncOpacity && firstRow != null && rowObj !== firstRow )
            self.sincronizarOpacidadesSecundarias( v, rowObj );
         if ( !self.isSyncingOp )
            self.actualizarPreview();
      };
      rowObj.op = spOp;
      rowObj.slOp = slOp;
      line2Sizer.add( lblFont );
      line2Sizer.add( btnFont );
      line2Sizer.addSpacing( 6 );
      line2Sizer.add( lblCol );
      line2Sizer.add( cbCol );
      line2Sizer.addSpacing( 6 );
      line2Sizer.add( lblOp );
      line2Sizer.add( slOp );
      line2Sizer.add( spOp );
      line2Sizer.addStretch();
      cardSizer.add( line1Sizer );
      cardSizer.add( line2Sizer );
      rowCont.sizer = cardSizer;
      rowCont.adjustToContents();
      rowCont.setFixedHeight( rowCont.height );
      self.linListSizer.add( rowCont );
      self.rows.push( rowObj );
      self.actualizarAnchosColumnas();
   };
   this.quitarUltimaLinea = function()
   {
      if ( self.rows.length <= 1 )
         return;
      var last = self.rows.pop();
      self.linListSizer.remove( last.cont );
      last.cont.hide();
      self.actualizarAnchosColumnas();
      self.actualizarPreview();
   };
   var headerFrame = new Frame( this );
   headerFrame.frameStyle = FrameStyle_Flat;
   var headerSizer = new VerticalSizer;
   headerSizer.margin = 0;
   var lblHeaderTable = new Label( headerFrame );
   aplicarFuenteUI( lblHeaderTable, 7, false, false );
   lblHeaderTable.useRichText = true;
   lblHeaderTable.wordWrapping = true;
   lblHeaderTable.text =
      "<table width='100%' border='1' cellspacing='0' cellpadding='3' style='border-collapse: collapse; border-color: #808080;'>" +
         "<tr bgcolor='#D9F0FD'>" +
            "<td align='center' style='color: #570069; font-size: 8.5pt;'><span style='font-size: 8.5pt;'><b><font color='#570069'>" + SCRIPT_TITULO + " " + SCRIPT_VERSION + "</font></b></span></td>" +
         "</tr>" +
         "<tr bgcolor='#EAEAEA'>" +
            "<td align='left' style='color: #000000; font-size: 7pt;'><span style='font-size: 7pt;'>" +
               SCRIPT_INFO_1 + "<br>" +
               SCRIPT_INFO_11 + "<br>" +
               SCRIPT_INFO_2 + "<br>" +
               SCRIPT_INFO_3 + "<br><br>" +
               SCRIPT_AUTOR +
            "</span></td>" +
         "</tr>" +
      "</table>";
   headerSizer.add( lblHeaderTable );
   headerFrame.sizer = headerSizer;
   this.viewList = new ViewList( this );
   aplicarFuenteUI( this.viewList, UI_FONT_PT, false, false );
   this.viewList.getMainViews();
   if ( this.targetView != null && !this.targetView.isNull )
      this.viewList.currentView = this.targetView;
   else
      this.targetView = this.viewList.currentView;
   this.viewList.onViewSelected = function( v )
   {
      self.targetView = v;
      self.prepararFondoVista();
   };
   var gLin = new GroupBox( this );
   aplicarFuenteUI( gLin, UI_FONT_PT, false, false );
   gLin.title = "Text Lines (Max 10)";
   this.gLinRef = gLin;
   var gLinMain = new VerticalSizer;
   gLinMain.margin = 4;
   gLinMain.spacing = 4;
   var btnAdd = makePaddedBtn( this, "+ Add Line" );
   this.btnAddRef = btnAdd;
   var btnDel = makePaddedBtn( this, "- Remove Last" );
   this.actualizarEstadoBotonesLineas = function()
   {
      btnAdd.enabled = ( self.rows.length < 10 );
      btnDel.enabled = ( self.rows.length > 1 );
   };
   btnAdd.onClick = function()
   {
      if ( self.rows.length >= 10 )
         return;
      var secondRow = self.rows.length > 1 ? self.rows[1] : null;
      var initOp = ( self.syncOpacity && secondRow != null ) ? secondRow.op.value : 100;
      self.agregarLinea( "", defFam, 26, false, false, 0xFFFFFFFF, initOp );
      self.actualizarEstadoBotonesLineas();
      self.actualizarPreview();
   };
   btnDel.onClick = function()
   {
      self.quitarUltimaLinea();
      self.actualizarEstadoBotonesLineas();
   };
   var btnApplyFontAll = makePaddedBtn( this, "Apply L1 Font to All" );
   btnApplyFontAll.toolTip = "Copy Line 1 font family, size, and style to all other lines.";
   btnApplyFontAll.onClick = function() { self.aplicarFuenteL1ATodas(); };
   this.chkSyncOp = new CheckBox( this );
   aplicarFuenteUI( this.chkSyncOp, UI_FONT_PT, false, false );
   this.chkSyncOp.text = "Sync Opacity (L2+)";
   this.chkSyncOp.checked = this.syncOpacity;
   this.chkSyncOp.toolTip = "Synchronize opacity sliders for all detail lines (excluding L1 title).";
   this.chkSyncOp.onCheck = function( checked )
   {
      self.syncOpacity = checked;
      var secondRow = self.rows.length > 1 ? self.rows[1] : null;
      if ( checked && secondRow != null )
      {
         self.sincronizarOpacidadesSecundarias( secondRow.op.value, secondRow );
         self.actualizarPreview();
      }
   };
   var linBtns = new HorizontalSizer;
   linBtns.marginLeft = 2 + ROW_PAD_LEFT;
   linBtns.spacing = 4;
   linBtns.add( btnAdd );
   linBtns.add( btnDel );
   linBtns.add( btnApplyFontAll );
   linBtns.addStretch();
   linBtns.add( this.chkSyncOp );
   gLinMain.add( this.scrollBox, 100 );
   gLinMain.add( linBtns );
   gLin.sizer = gLinMain;
   var defTxt = new Array( "M42 - Orion Nebula", "Telescope 80ED | ASI2600MC", "Integration: 4h 30m (54 x 300s)", "@YourAstroHandle" );
   var defTam = new Array(); defTam.push( 48 ); defTam.push( 30 ); defTam.push( 28 ); defTam.push( 28 );
   var defOpa = new Array(); defOpa.push( 100 ); defOpa.push( 100 ); defOpa.push( 100 ); defOpa.push( 100 );
   var defNeg = new Array(); defNeg.push( true ); defNeg.push( false ); defNeg.push( false ); defNeg.push( false );
   var defCur = new Array(); defCur.push( false ); defCur.push( false ); defCur.push( false ); defCur.push( true );
   var savedCount = rInt( "numRows", 4 );
   if ( savedCount < 1 )
      savedCount = 4;
   if ( savedCount > 10 )
      savedCount = 10;
   for ( var i = 0; i < savedCount; ++i )
   {
      this.agregarLinea(
         rStr( "txt_" + i, i < defTxt.length ? defTxt[i] : "" ),
         rStr( "fam_" + i, defFam ),
         rInt( "tam_" + i, i < defTam.length ? defTam[i] : 26 ),
         rBol( "neg_" + i, i < defNeg.length ? defNeg[i] : false ),
         rBol( "cur_" + i, i < defCur.length ? defCur[i] : false ),
         rU32( "col_" + i, 0xFFFFFFFF ),
         rInt( "opa_" + i, i < defOpa.length ? defOpa[i] : 100 )
      );
   }
   this.actualizarEstadoBotonesLineas();
   var gMar = new GroupBox( this );
   aplicarFuenteUI( gMar, UI_FONT_PT, false, false );
   gMar.title = "Rectangle (1px Radius Corners), Alignment and Margins";
   var sMar = new VerticalSizer;
   sMar.margin = 6;
   sMar.spacing = 4;
   var marProbe = new Label( this );
   aplicarFuenteUI( marProbe, UI_FONT_PT, false, false );
   var marTexts = new Array(
      "Frame Opacity (%):", "Edge Smooth (%):", "Line Spacing (px):",
      "Thickness:", "H Margin (px):", "Image Opacity (%):", "Image Scale (%):"
   );
   var LBL_COL1_W = 142;
   for ( var ml = 0; ml < marTexts.length; ++ml )
      LBL_COL1_W = Math.max( LBL_COL1_W, marProbe.font.width( marTexts[ml] ) + 18 );
   marProbe.hide();
   this.opM = new NumericControl( this );
   aplicarFuenteUI( this.opM.label, UI_FONT_PT, false, false );
   aplicarFuenteUI( this.opM.edit, UI_FONT_PT, false, false );
   this.opM.label.text = "Frame Opacity (%):";
   this.opM.label.setMinWidth( LBL_COL1_W );
   this.opM.label.setFixedWidth( LBL_COL1_W );
   this.opM.label.textAlignment = TextAlign_Left | TextAlign_VertCenter;
   this.opM.setRange( 0, 100 );
   this.opM.slider.setRange( 0, 100 );
   this.opM.slider.setFixedWidth( 160 );
   this.opM.edit.setFixedWidth( 46 );
   this.opM.setPrecision( 0 );
   this.opM.setValue( this.opacidadMarco );
   this.opM.onValueUpdated = function( v ) { self.opacidadMarco = v; self.actualizarPreview(); };
   var rBor0 = new HorizontalSizer;
   rBor0.add( this.opM );
   rBor0.addStretch();
   this.ncSmooth = new NumericControl( this );
   aplicarFuenteUI( this.ncSmooth.label, UI_FONT_PT, false, false );
   aplicarFuenteUI( this.ncSmooth.edit, UI_FONT_PT, false, false );
   this.ncSmooth.label.text = "Edge Smooth (%):";
   this.ncSmooth.label.setMinWidth( LBL_COL1_W );
   this.ncSmooth.label.setFixedWidth( LBL_COL1_W );
   this.ncSmooth.label.textAlignment = TextAlign_Left | TextAlign_VertCenter;
   this.ncSmooth.setRange( 0, 100 );
   this.ncSmooth.slider.setRange( 0, 100 );
   this.ncSmooth.slider.setFixedWidth( 160 );
   this.ncSmooth.edit.setFixedWidth( 46 );
   this.ncSmooth.setPrecision( 0 );
   this.ncSmooth.setValue( this.edgeSmooth );
   this.ncSmooth.onValueUpdated = function( v ) { self.edgeSmooth = v; self.actualizarPreview(); };
   var rBorSmooth = new HorizontalSizer;
   rBorSmooth.add( this.ncSmooth );
   rBorSmooth.addStretch();
   this.ncLineSpacing = new NumericControl( this );
   aplicarFuenteUI( this.ncLineSpacing.label, UI_FONT_PT, false, false );
   aplicarFuenteUI( this.ncLineSpacing.edit, UI_FONT_PT, false, false );
   this.ncLineSpacing.label.text = "Line Spacing (px):";
   this.ncLineSpacing.label.setMinWidth( LBL_COL1_W );
   this.ncLineSpacing.label.setFixedWidth( LBL_COL1_W );
   this.ncLineSpacing.label.textAlignment = TextAlign_Left | TextAlign_VertCenter;
   this.ncLineSpacing.setRange( -20, 80 );
   this.ncLineSpacing.slider.setRange( -20, 80 );
   this.ncLineSpacing.slider.setFixedWidth( 160 );
   this.ncLineSpacing.edit.setFixedWidth( 46 );
   this.ncLineSpacing.setPrecision( 0 );
   this.ncLineSpacing.setValue( this.lineSpacing );
   this.ncLineSpacing.onValueUpdated = function( v ) { self.lineSpacing = v; self.actualizarPreview(); };
   var lRot = lbl( this, "Rotation:", false );
   lRot.setFixedWidth( lRot.font.width( "Rotation:" ) + 6 );
   this.cbRot = new ComboBox( this );
   aplicarFuenteUI( this.cbRot, UI_FONT_PT, false, false );
   this.cbRot.addItem( "Horizontal (0\u00B0)" );
   this.cbRot.addItem( "Vertical -90\u00B0" );
   this.cbRot.addItem( "Vertical +90\u00B0" );
   this.cbRot.currentItem = this.rotacion;
   this.cbRot.toolTip = "Rotate the entire framed rectangle horizontally or vertically (left/right sides).";
   this.cbRot.onItemSelected = function( idx )
   {
      self.rotacion = idx;
      if ( self.targetView != null && !self.targetView.isNull )
      {
         var rBmp = renderBitmap( self );
         if ( rBmp != null )
         {
            var iw = self.targetView.image.width;
            var ih = self.targetView.image.height;
            self.posX = Math.max( 0, Math.min( Math.max( 0, iw - rBmp.width ), self.posX ) );
            self.posY = Math.max( 0, Math.min( Math.max( 0, ih - rBmp.height ), self.posY ) );
         }
      }
      self.actualizarPreview();
   };
   var rBorLineSp = new HorizontalSizer;
   rBorLineSp.spacing = 6;
   rBorLineSp.add( this.ncLineSpacing );
   rBorLineSp.addSpacing( 6 );
   rBorLineSp.add( lRot );
   rBorLineSp.add( this.cbRot );
   rBorLineSp.addStretch();
   var rBor1 = new HorizontalSizer;
   rBor1.spacing = 6;
   this.spG = new SpinBox( this );
   aplicarFuenteUI( this.spG, UI_FONT_PT, false, false );
   this.spG.minValue = 0;
   this.spG.maxValue = 30;
   this.spG.value = this.grosorMarco;
   this.spG.onValueUpdated = function( v ) { self.grosorMarco = v; self.actualizarPreview(); };
   this.cbC = new ColorComboBox( this );
   aplicarFuenteUI( this.cbC, UI_FONT_PT, false, false );
   this.cbC.setCurrentColor( this.colorMarco );
   this.cbC.setFixedWidth( calcColorComboWidth( this.cbC, 92 ) );
   this.cbC.onColorSelected = function( c )
   {
      self.colorMarco = c;
      self.cbC.setFixedWidth( calcColorComboWidth( self.cbC, 92 ) );
      self.actualizarPreview();
   };
   var lThk = lbl( this, "Thickness:", false );
   lThk.setFixedWidth( LBL_COL1_W );
   var lCol = lbl( this, "Color:", false );
   lCol.setFixedWidth( lCol.font.width( "Color:" ) + 6 );
   rBor1.add( lThk );
   rBor1.add( this.spG );
   rBor1.addSpacing( 6 );
   rBor1.add( lCol );
   rBor1.add( this.cbC );
   rBor1.addStretch();
   var rBor2 = new HorizontalSizer;
   rBor2.spacing = 6;
   this.spH = new SpinBox( this );
   aplicarFuenteUI( this.spH, UI_FONT_PT, false, false );
   this.spH.minValue = 0;
   this.spH.maxValue = 250;
   this.spH.value = this.margenH;
   this.spH.onValueUpdated = function( v ) { self.margenH = v; self.actualizarPreview(); };
   this.spV = new SpinBox( this );
   aplicarFuenteUI( this.spV, UI_FONT_PT, false, false );
   this.spV.minValue = 0;
   this.spV.maxValue = 250;
   this.spV.value = this.margenV;
   this.spV.onValueUpdated = function( v ) { self.margenV = v; self.actualizarPreview(); };
   this.cbAli = new ComboBox( this );
   aplicarFuenteUI( this.cbAli, UI_FONT_PT, false, false );
   this.cbAli.addItem( "Left" );
   this.cbAli.addItem( "Centered" );
   this.cbAli.addItem( "Right" );
   this.cbAli.currentItem = this.alineacion;
   this.cbAli.onItemSelected = function( idx ) { self.alineacion = idx; self.actualizarPreview(); };
   var lHm  = lbl( this, "H Margin (px):", false );
   lHm.setFixedWidth( LBL_COL1_W );
   var lVm  = lbl( this, "V Margin (px):", false );
   lVm.setFixedWidth( lVm.font.width( "V Margin (px):" ) + 6 );
   var lAli = lbl( this, "Alignment:", false );
   lAli.setFixedWidth( lAli.font.width( "Alignment:" ) + 6 );
   rBor2.add( lHm );
   rBor2.add( this.spH );
   rBor2.addSpacing( 4 );
   rBor2.add( lVm );
   rBor2.add( this.spV );
   rBor2.addSpacing( 4 );
   rBor2.add( lAli );
   rBor2.add( this.cbAli );
   rBor2.addStretch();
   sMar.add( rBor0 );
   sMar.add( rBorSmooth );
   sMar.add( rBorLineSp );
   sMar.add( rBor1 );
   sMar.add( rBor2 );
   gMar.sizer = sMar;
   var gLogo = new GroupBox( this );
   aplicarFuenteUI( gLogo, UI_FONT_PT, false, false );
   gLogo.title = "UPLOAD IMAGE (Drag onto View to Position)";
   var sLogo = new VerticalSizer;
   sLogo.margin = 6;
   sLogo.spacing = 4;
   var btnUploadImg = makePaddedBtn( this, "Upload Image...", ":/icons/folder.png" );
   btnUploadImg.onClick = function()
   {
      var ofd = new OpenFileDialog;
      ofd.caption = "Select Overlay Image (PNG, JPG, TIFF, BMP)";
      ofd.filters = new Array(
         new Array( "Images (*.png *.jpg *.jpeg *.tif *.tiff *.bmp)", "*.png", "*.jpg", "*.jpeg", "*.tif", "*.tiff", "*.bmp" ),
         new Array( "All Files (*.*)", "*" )
      );
      if ( ofd.execute() )
      {
         if ( self.cargarImagenDesdeRuta( getDialogFilePath( ofd ) ) )
            self.actualizarPreview();
      }
   };
   var btnClearImg = makePaddedBtn( this, "Remove", ":/icons/delete.png" );
   btnClearImg.onClick = function()
   {
      self.cargarImagenDesdeRuta( "" );
      self.actualizarPreview();
   };
   this.lblLogoFile = lbl( this, "No image loaded", false );
   if ( this.logoPath && this.logoPath.length > 0 )
      this.cargarImagenDesdeRuta( this.logoPath );
   var rLogoTop = new HorizontalSizer;
   rLogoTop.spacing = 6;
   rLogoTop.add( btnUploadImg );
   rLogoTop.add( btnClearImg );
   rLogoTop.add( this.lblLogoFile, 100 );
   this.ncLogoOp = new NumericControl( this );
   aplicarFuenteUI( this.ncLogoOp.label, UI_FONT_PT, false, false );
   aplicarFuenteUI( this.ncLogoOp.edit, UI_FONT_PT, false, false );
   this.ncLogoOp.label.text = "Image Opacity (%):";
   this.ncLogoOp.label.setMinWidth( LBL_COL1_W );
   this.ncLogoOp.label.setFixedWidth( LBL_COL1_W );
   this.ncLogoOp.label.textAlignment = TextAlign_Left | TextAlign_VertCenter;
   this.ncLogoOp.setRange( 0, 100 );
   this.ncLogoOp.slider.setRange( 0, 100 );
   this.ncLogoOp.slider.setFixedWidth( 160 );
   this.ncLogoOp.edit.setFixedWidth( 46 );
   this.ncLogoOp.setPrecision( 0 );
   this.ncLogoOp.setValue( this.logoOpacity );
   this.ncLogoOp.onValueUpdated = function( v ) { self.logoOpacity = v; self.actualizarPreview(); };
   var rLogoOp = new HorizontalSizer;
   rLogoOp.add( this.ncLogoOp );
   rLogoOp.addStretch();
   this.ncLogoScale = new NumericControl( this );
   aplicarFuenteUI( this.ncLogoScale.label, UI_FONT_PT, false, false );
   aplicarFuenteUI( this.ncLogoScale.edit, UI_FONT_PT, false, false );
   this.ncLogoScale.label.text = "Image Scale (%):";
   this.ncLogoScale.label.setMinWidth( LBL_COL1_W );
   this.ncLogoScale.label.setFixedWidth( LBL_COL1_W );
   this.ncLogoScale.label.textAlignment = TextAlign_Left | TextAlign_VertCenter;
   this.ncLogoScale.setRange( 5, 300 );
   this.ncLogoScale.slider.setRange( 5, 300 );
   this.ncLogoScale.slider.setFixedWidth( 160 );
   this.ncLogoScale.edit.setFixedWidth( 46 );
   this.ncLogoScale.setPrecision( 0 );
   this.ncLogoScale.setValue( this.logoScale );
   this.ncLogoScale.onValueUpdated = function( v ) { self.logoScale = v; self.actualizarPreview(); };
   var rLogoScale = new HorizontalSizer;
   rLogoScale.add( this.ncLogoScale );
   rLogoScale.addStretch();
   sLogo.add( rLogoTop );
   sLogo.add( rLogoOp );
   sLogo.add( rLogoScale );
   gLogo.sizer = sLogo;
   var rowView = new HorizontalSizer;
   rowView.spacing = 6;
   rowView.add( lbl( this, "Target View:", false ) );
   rowView.add( this.viewList, 100 );
   var leftContainer = new Control( this );
   leftContainer.setFixedWidth( 640 );
   var leftPanel = new VerticalSizer;
   leftPanel.spacing = 5;
   leftPanel.add( headerFrame );
   leftPanel.add( rowView );
   leftPanel.add( gLin, 100 );
   leftPanel.add( gMar );
   leftPanel.add( gLogo );
   leftContainer.sizer = leftPanel;
   var gPrev = new GroupBox( this );
   aplicarFuenteUI( gPrev, UI_FONT_PT, false, false );
   gPrev.title = "Preview (Wheel: Zoom | Drag Text or Uploaded Image: Move | Drag Background: Pan)";
   var sPrev = new VerticalSizer;
   sPrev.margin = 6;
   sPrev.spacing = 5;
   var rPreTop = new HorizontalSizer;
   rPreTop.spacing = 4;
   this.lblInfoPrev = lbl( this, "", false );
   var bZIn  = new PushButton( this );
   bZIn.text  = "+";
   aplicarFuentePequenaBoton( bZIn, false );
   bZIn.styleSheet  = BTN_ZOOM_CSS;
   bZIn.adjustToContents();
   bZIn.setMinWidth( Math.max( 26, bZIn.width + 4 ) );
   bZIn.onClick  = function() { self.ajustarZoom( self.zoomFactor * 1.25 ); };
   var bZOut = new PushButton( this );
   bZOut.text = "-";
   aplicarFuentePequenaBoton( bZOut, false );
   bZOut.styleSheet = BTN_ZOOM_CSS;
   bZOut.adjustToContents();
   bZOut.setMinWidth( Math.max( 26, bZOut.width + 4 ) );
   bZOut.onClick = function() { self.ajustarZoom( self.zoomFactor / 1.25 ); };
   var bZFit = new PushButton( this );
   bZFit.text = "Fit";
   aplicarFuentePequenaBoton( bZFit, false );
   bZFit.styleSheet = BTN_ZOOM_CSS;
   bZFit.adjustToContents();
   bZFit.setMinWidth( Math.max( 40, bZFit.font.width( "Fit" ) + 18 ) );
   bZFit.onClick = function() { self.fitZoom = true; self.actualizarPreview(); };
   var bZ100 = new PushButton( this );
   bZ100.text = "1:1";
   aplicarFuentePequenaBoton( bZ100, false );
   bZ100.styleSheet = BTN_ZOOM_CSS;
   bZ100.adjustToContents();
   bZ100.setMinWidth( Math.max( 40, bZ100.font.width( "1:1" ) + 18 ) );
   bZ100.onClick = function() { self.ajustarZoom( 1.0 ); };
   rPreTop.add( this.lblInfoPrev );
   rPreTop.addStretch();
   rPreTop.add( bZIn );
   rPreTop.add( bZOut );
   rPreTop.add( bZFit );
   rPreTop.add( bZ100 );
   this.actualizarEstiloBotonesObj = function()
   {
      if ( self.btnDeepSky != null )
      {
         self.btnDeepSky.text = self.showDeepSky ? "DeepSky [ON]" : "DeepSky";
         aplicarFuentePequenaBoton( self.btnDeepSky, self.showDeepSky );
         self.btnDeepSky.styleSheet = self.showDeepSky
            ? "QPushButton { font-size: 8pt; padding: 3px 8px; background-color: #1F5E78; color: #FFFFFF; font-weight: bold; }"
            : "QPushButton { font-size: 8pt; padding: 3px 8px; }";
      }
      if ( self.btnStars != null )
      {
         self.btnStars.text = self.showStars ? "Stars [ON]" : "Stars";
         aplicarFuentePequenaBoton( self.btnStars, self.showStars );
         self.btnStars.styleSheet = self.showStars
            ? "QPushButton { font-size: 8pt; padding: 3px 8px; background-color: #7A5B14; color: #FFFFFF; font-weight: bold; }"
            : "QPushButton { font-size: 8pt; padding: 3px 8px; }";
      }
   };
   this.enviarObjetoAL1 = function( nombreObj )
   {
      if ( !nombreObj || nombreObj.length == 0 || self.rows.length == 0 )
         return;
      var r0 = self.rows[0];
      r0.ed.text = nombreObj;
      self.actualizarPreview();
   };
   this.objFilterBox = new Control( this );
   this.objFilterBox.visible = false;
   this.objListCollapsed = false;
   var sObjFilter = new VerticalSizer;
   sObjFilter.spacing = 3;
   var rObjFilterTop = new HorizontalSizer;
   rObjFilterTop.spacing = 5;
   var lblFilterHint = lbl( this, "Visible Objects (Check/Uncheck):", false );
   aplicarFuenteUI( lblFilterHint, UI_FONT_PT, true, false );
   lblFilterHint.styleSheet = "QLabel { font-size: 8pt; font-weight: bold; }";
   this.btnToggleObjList = new PushButton( this );
   this.btnToggleObjList.text = "Hide List";
   aplicarFuentePequenaBoton( this.btnToggleObjList, false );
   this.btnToggleObjList.styleSheet = BTN_ZOOM_CSS;
   this.btnToggleObjList.adjustToContents();
   var wToggleObj = Math.max( this.btnToggleObjList.font.width( "Hide List" ), this.btnToggleObjList.font.width( "Show List" ) ) + 20;
   this.btnToggleObjList.setMinWidth( Math.max( 72, Math.max( this.btnToggleObjList.width + 6, wToggleObj ) ) );
   this.btnToggleObjList.toolTip = "Collapse or expand the object checklist to maximize preview area.";
   this.btnToggleObjList.onClick = function()
   {
      self.objListCollapsed = !self.objListCollapsed;
      self.treeObjects.visible = !self.objListCollapsed;
      self.btnToggleObjList.text = self.objListCollapsed ? "Show List" : "Hide List";
      self.previewCtrl.repaint();
   };
   var btnSelAllObj = new PushButton( this );
   btnSelAllObj.text = "Select All";
   aplicarFuentePequenaBoton( btnSelAllObj, false );
   btnSelAllObj.styleSheet = BTN_ZOOM_CSS;
   btnSelAllObj.adjustToContents();
   btnSelAllObj.setMinWidth( Math.max( 72, Math.max( btnSelAllObj.width + 6, btnSelAllObj.font.width( "Select All" ) + 20 ) ) );
   btnSelAllObj.onClick = function()
   {
      self.updatingTreeObjects = true;
      for ( var i = 0; i < self.detectedObjects.length; ++i )
         self.detectedObjects[i].visible = true;
      for ( var n = 0; n < self.treeObjects.numberOfChildren; ++n )
         self.treeObjects.child( n ).checked = true;
      self.updatingTreeObjects = false;
      self.refrescarSoloObjetos();
   };
   var btnDeselAllObj = new PushButton( this );
   btnDeselAllObj.text = "Deselect All";
   aplicarFuentePequenaBoton( btnDeselAllObj, false );
   btnDeselAllObj.styleSheet = BTN_ZOOM_CSS;
   btnDeselAllObj.adjustToContents();
   btnDeselAllObj.setMinWidth( Math.max( 84, Math.max( btnDeselAllObj.width + 6, btnDeselAllObj.font.width( "Deselect All" ) + 20 ) ) );
   btnDeselAllObj.onClick = function()
   {
      self.updatingTreeObjects = true;
      for ( var i = 0; i < self.detectedObjects.length; ++i )
         self.detectedObjects[i].visible = false;
      for ( var n = 0; n < self.treeObjects.numberOfChildren; ++n )
         self.treeObjects.child( n ).checked = false;
      self.updatingTreeObjects = false;
      self.refrescarSoloObjetos();
   };
   rObjFilterTop.add( lblFilterHint );
   rObjFilterTop.add( this.btnToggleObjList );
   rObjFilterTop.addStretch();
   rObjFilterTop.add( btnSelAllObj );
   rObjFilterTop.add( btnDeselAllObj );
   this.treeObjects = new TreeBox( this );
   aplicarFuenteUI( this.treeObjects, UI_FONT_PT, false, false );
   this.treeObjects.headerVisible = false;
   this.treeObjects.rootDecoration = false;
   this.treeObjects.setFixedHeight( 85 );
   this.treeObjects.toolTip = "Click anywhere on a row to toggle its visibility in the image.";
   this.treeObjects.onNodeUpdated = function( node, col )
   {
      if ( self.updatingTreeObjects || node == null )
         return;
      var idx = node.objIndex;
      if ( idx !== undefined && idx >= 0 && idx < self.detectedObjects.length )
      {
         self.lastNodeUpdatedIdx = idx;
         if ( self.detectedObjects[idx].visible !== node.checked )
         {
            self.detectedObjects[idx].visible = node.checked;
            self.refrescarSoloObjetos();
         }
         self.lastNodeUpdatedTime = Date.now();
      }
   };
   this.treeObjects.onNodeClicked = function( node, col )
   {
      if ( self.updatingTreeObjects || node == null )
         return;
      var idx = node.objIndex;
      if ( idx === undefined || idx < 0 || idx >= self.detectedObjects.length )
         return;
      if ( self.lastNodeUpdatedIdx === idx && ( Date.now() - self.lastNodeUpdatedTime ) < 150 )
      {
         self.lastNodeUpdatedIdx = -1;
         return;
      }
      self.lastNodeUpdatedIdx = -1;
      self.updatingTreeObjects = true;
      node.checked = !node.checked;
      self.updatingTreeObjects = false;
      self.detectedObjects[idx].visible = node.checked;
      self.refrescarSoloObjetos();
   };
   sObjFilter.add( rObjFilterTop );
   sObjFilter.add( this.treeObjects );
   this.objFilterBox.sizer = sObjFilter;
   this.actualizarComboObjetos = function()
   {
      if ( self.cbObjectsList == null || self.btnSendToL1 == null )
         return;
      self.updatingTreeObjects = true;
      self.lastNodeUpdatedIdx  = -1;
      self.lastNodeUpdatedTime = 0;
      self.cbObjectsList.clear();
      if ( self.treeObjects != null )
         self.treeObjects.clear();
      var activo = ( self.showDeepSky || self.showStars ) && ( self.detectedObjects != null && self.detectedObjects.length > 0 );
      if ( activo )
      {
         for ( var i = 0; i < self.detectedObjects.length; ++i )
         {
            var obj = self.detectedObjects[i];
            self.cbObjectsList.addItem( obj.name );
            if ( self.treeObjects != null )
            {
               var node = new TreeBoxNode( self.treeObjects );
               node.checkable = true;
               node.checked = ( obj.visible !== false );
               node.objIndex = i;
               node.setText( 0, ( obj.isStar ? "[Star] " : "[DSO] " ) + obj.name );
            }
         }
         self.cbObjectsList.currentItem = 0;
         self.cbObjectsList.visible = true;
         self.btnSendToL1.visible = true;
         if ( self.objFilterBox != null )
         {
            self.objFilterBox.visible = true;
            self.treeObjects.visible = !self.objListCollapsed;
         }
      }
      else
      {
         self.cbObjectsList.visible = false;
         self.btnSendToL1.visible = false;
         if ( self.objFilterBox != null )
            self.objFilterBox.visible = false;
      }
      self.updatingTreeObjects = false;
   };
   this.btnDeepSky = new PushButton( this );
   this.btnDeepSky.text = "DeepSky";
   aplicarFuentePequenaBoton( this.btnDeepSky, false );
   this.btnDeepSky.styleSheet = "QPushButton { font-size: 8pt; padding: 3px 8px; }";
   this.btnDeepSky.setMinWidth( Math.max( 96, this.btnDeepSky.font.width( "DeepSky [ON]" ) + 24 ) );
   this.btnDeepSky.toolTip = "Load and toggle top 50 brightest Deep-Sky Objects (Messier, NGC, IC, Sharpless, Abell, Arp, Melotte).";
   this.btnDeepSky.onClick = function()
   {
      self.showDeepSky = !self.showDeepSky;
      if ( self.showDeepSky && self.cachedDeepSky != null )
      {
         for ( var i = 0; i < self.cachedDeepSky.length; ++i )
            self.cachedDeepSky[i].visible = true;
      }
      self.actualizarEstiloBotonesObj();
      self.reconstruirListaObjetos();
   };
   this.btnStars = new PushButton( this );
   this.btnStars.text = "Stars";
   aplicarFuentePequenaBoton( this.btnStars, false );
   this.btnStars.styleSheet = "QPushButton { font-size: 8pt; padding: 3px 8px; }";
   this.btnStars.setMinWidth( Math.max( 86, this.btnStars.font.width( "Stars [ON]" ) + 24 ) );
   this.btnStars.toolTip = "Load and toggle top 50 brightest stars (Wolf-Rayet, Named Stars & Local Gaia DR3).";
   this.btnStars.onClick = function()
   {
      self.showStars = !self.showStars;
      if ( self.showStars && self.cachedStars != null )
      {
         for ( var j = 0; j < self.cachedStars.length; ++j )
            self.cachedStars[j].visible = true;
      }
      self.actualizarEstiloBotonesObj();
      self.reconstruirListaObjetos();
   };
   this.cbObjColor = new ColorComboBox( this );
   aplicarFuenteUI( this.cbObjColor, UI_FONT_PT, false, false );
   this.cbObjColor.setCurrentColor( this.objectsColor );
   this.cbObjColor.setFixedWidth( calcColorComboWidth( this.cbObjColor, 92 ) );
   this.cbObjColor.toolTip = "Color for detected Deep-Sky & Star labels and markers.";
   this.cbObjColor.onColorSelected = function( c )
   {
      self.objectsColor = c;
      self.cbObjColor.setFixedWidth( calcColorComboWidth( self.cbObjColor, 92 ) );
      Settings.write( PREF + "objCol", DataType_UInt32, self.objectsColor );
      self.refrescarSoloObjetos();
   };
   this.cbObjectsList = new ComboBox( this );
   aplicarFuenteUI( this.cbObjectsList, UI_FONT_PT, false, false );
   this.cbObjectsList.visible = false;
   this.cbObjectsList.minWidth = 140;
   this.cbObjectsList.toolTip = "Select a detected object or star to send its name to Line 1 (L1).";
   this.cbObjectsList.onItemSelected = function( idx )
   {
      if ( idx >= 0 && idx < self.cbObjectsList.numberOfItems )
         self.enviarObjetoAL1( self.cbObjectsList.itemText( idx ) );
   };
   this.btnSendToL1 = new PushButton( this );
   this.btnSendToL1.text = "-> L1";
   this.btnSendToL1.visible = false;
   aplicarFuentePequenaBoton( this.btnSendToL1, false );
   this.btnSendToL1.styleSheet = BTN_ZOOM_CSS;
   this.btnSendToL1.adjustToContents();
   this.btnSendToL1.setMinWidth( Math.max( 48, Math.max( this.btnSendToL1.width + 6, this.btnSendToL1.font.width( "-> L1" ) + 18 ) ) );
   this.btnSendToL1.toolTip = "Copy selected object name into Line 1 (Title).";
   this.btnSendToL1.onClick = function()
   {
      if ( self.cbObjectsList.numberOfItems > 0 && self.cbObjectsList.currentItem >= 0 )
         self.enviarObjetoAL1( self.cbObjectsList.itemText( self.cbObjectsList.currentItem ) );
   };
   var rPreObjRow = new HorizontalSizer;
   rPreObjRow.spacing = 5;
   rPreObjRow.add( this.btnDeepSky );
   rPreObjRow.add( this.btnStars );
   rPreObjRow.add( this.cbObjColor );
   rPreObjRow.addSpacing( 4 );
   rPreObjRow.add( this.cbObjectsList, 100 );
   rPreObjRow.add( this.btnSendToL1 );
   rPreObjRow.addStretch();
   this.progressBarCtrl = new Control( this );
   this.progressBarCtrl.setFixedHeight( 18 );
   this.progressBarCtrl.visible = false;
   this.progressBarCtrl.onPaint = function()
   {
      var g = new VectorGraphics( this );
      var w = this.width, h = this.height;
      g.fillRect( 0, 0, w, h, new Brush( 0xFF222222 ) );
      g.pen = new Pen( 0xFF4A4A4A );
      g.drawRect( 0, 0, w - 1, h - 1 );
      var fillW = Math.round( ( w - 2 ) * ( self.loadProgressPct / 100.0 ) );
      if ( fillW > 0 )
         g.fillRect( 1, 1, Math.min( w - 1, 1 + fillW ), h - 1, new Brush( 0xFF1F6E8C ) );
      g.font = crearFuente( resolverFamiliaUI( self ), UI_FONT_PT, false, false );
      g.pen = new Pen( 0xFFFFFFFF );
      var txt = self.loadProgressMsg + " (" + self.loadProgressPct + "%)";
      g.drawText( 10, Math.round( ( h + g.font.ascent ) / 2 ) - 1, txt );
      g.end();
   };
   this.previewCtrl = new Control( this );
   this.previewCtrl.setMinSize( 480, 320 );
   this.previewCtrl.onMouseWheel = function( x, y, delta )
   {
      var factor = ( delta > 0 ) ? 1.15 : ( 1.0 / 1.15 );
      self.ajustarZoom( self.zoomFactor * factor, x, y );
   };
   this.previewCtrl.onMousePress = function( x, y, button )
   {
      if ( button != 1 || self.viewBmp == null )
         return;
      self.dragStartX = x;
      self.dragStartY = y;
      if ( self.logoPreviewBmp != null )
      {
         var lx = self.panX + Math.round( self.logoPosX * self.zoomFactor );
         var ly = self.panY + Math.round( self.logoPosY * self.zoomFactor );
         var lw = Math.max( 20, Math.round( self.logoPreviewBmp.width * self.zoomFactor ) );
         var lh = Math.max( 20, Math.round( self.logoPreviewBmp.height * self.zoomFactor ) );
         if ( x >= lx && x <= lx + lw && y >= ly && y <= ly + lh )
         {
            self.dragMode = 3;
            self.origPosX = self.logoPosX;
            self.origPosY = self.logoPosY;
            return;
         }
      }
      if ( self.previewBmp != null )
      {
         var sx = self.panX + Math.round( self.posX * self.zoomFactor );
         var sy = self.panY + Math.round( self.posY * self.zoomFactor );
         var sw = Math.max( 20, Math.round( self.previewBmp.width * self.zoomFactor ) );
         var sh = Math.max( 20, Math.round( self.previewBmp.height * self.zoomFactor ) );
         if ( x >= sx && x <= sx + sw && y >= sy && y <= sy + sh )
         {
            self.dragMode = 1;
            self.origPosX = self.posX;
            self.origPosY = self.posY;
            return;
         }
      }
      self.dragMode = 2;
      self.origPanX = self.panX;
      self.origPanY = self.panY;
   };
   this.previewCtrl.onMouseMove = function( x, y )
   {
      if ( self.dragMode == 1 && self.targetView != null && !self.targetView.isNull && self.previewBmp != null )
      {
         var dx = Math.round( ( x - self.dragStartX ) / self.zoomFactor );
         var dy = Math.round( ( y - self.dragStartY ) / self.zoomFactor );
         var maxX = Math.max( 0, self.targetView.image.width - self.previewBmp.width );
         var maxY = Math.max( 0, self.targetView.image.height - self.previewBmp.height );
         self.posX = Math.max( 0, Math.min( maxX, self.origPosX + dx ) );
         self.posY = Math.max( 0, Math.min( maxY, self.origPosY + dy ) );
         var visCount = self.obtenerObjetosVisibles().length;
         var zPct = Math.round( self.zoomFactor * 100 );
         self.lblInfoPrev.text = "Zoom: " + zPct + "% | Pos: (" + self.posX + "," + self.posY + ")" +
                                 " | Objects: " + visCount + "/" + self.detectedObjects.length;
         self.previewCtrl.repaint();
      }
      else if ( self.dragMode == 3 && self.targetView != null && !self.targetView.isNull && self.logoPreviewBmp != null )
      {
         var dx = Math.round( ( x - self.dragStartX ) / self.zoomFactor );
         var dy = Math.round( ( y - self.dragStartY ) / self.zoomFactor );
         var maxX = Math.max( 0, self.targetView.image.width - self.logoPreviewBmp.width );
         var maxY = Math.max( 0, self.targetView.image.height - self.logoPreviewBmp.height );
         self.logoPosX = Math.max( 0, Math.min( maxX, self.origPosX + dx ) );
         self.logoPosY = Math.max( 0, Math.min( maxY, self.origPosY + dy ) );
         self.previewCtrl.repaint();
      }
      else if ( self.dragMode == 2 )
      {
         self.fitZoom = false;
         self.panX = self.origPanX + ( x - self.dragStartX );
         self.panY = self.origPanY + ( y - self.dragStartY );
         self.previewCtrl.repaint();
      }
   };
   this.previewCtrl.onMouseRelease = function() { self.dragMode = 0; };
   this.previewCtrl.onPaint = function()
   {
      var g = new VectorGraphics( this );
      var w = this.width, h = this.height;
      g.fillRect( 0, 0, w, h, new Brush( 0xFF141414 ) );
      if ( self.viewBmp != null )
      {
         var vw = self.viewBmp.width, vh = self.viewBmp.height;
         if ( self.fitZoom )
         {
            self.zoomFactor = Math.min( ( w - 8 ) / vw, ( h - 8 ) / vh );
            self.panX = Math.round( ( w - vw * self.zoomFactor ) / 2 );
            self.panY = Math.round( ( h - vh * self.zoomFactor ) / 2 );
            var visCount = self.obtenerObjetosVisibles().length;
            var zPct = Math.round( self.zoomFactor * 100 );
            self.lblInfoPrev.text = "Zoom: " + zPct + "% | Pos: (" + self.posX + "," + self.posY + ")" +
                                    " | Objects: " + visCount + "/" + self.detectedObjects.length;
         }
         var dw = Math.round( vw * self.zoomFactor ), dh = Math.round( vh * self.zoomFactor );
         g.drawScaledBitmap( self.panX, self.panY, self.panX + dw, self.panY + dh, self.viewBmp );
         if ( self.cachedObjOverlayBmp != null )
            g.drawScaledBitmap( self.panX, self.panY, self.panX + dw, self.panY + dh, self.cachedObjOverlayBmp );
         if ( self.previewBmp != null )
         {
            var sx = self.panX + Math.round( self.posX * self.zoomFactor );
            var sy = self.panY + Math.round( self.posY * self.zoomFactor );
            var sw = Math.max( 1, Math.round( self.previewBmp.width * self.zoomFactor ) );
            var sh = Math.max( 1, Math.round( self.previewBmp.height * self.zoomFactor ) );
            g.drawScaledBitmap( sx, sy, sx + sw, sy + sh, self.previewBmp );
         }
         if ( self.logoPreviewBmp != null )
         {
            var lx = self.panX + Math.round( self.logoPosX * self.zoomFactor );
            var ly = self.panY + Math.round( self.logoPosY * self.zoomFactor );
            var lw = Math.max( 1, Math.round( self.logoPreviewBmp.width * self.zoomFactor ) );
            var lh = Math.max( 1, Math.round( self.logoPreviewBmp.height * self.zoomFactor ) );
            g.drawScaledBitmap( lx, ly, lx + lw, ly + lh, self.logoPreviewBmp );
         }
      }
      g.end();
   };
   var bTL = makePaddedBtn( this, "Top Left" );      bTL.onClick = function() { self.moverA( "TL" ); };
   var bTC = makePaddedBtn( this, "Top Center" );    bTC.onClick = function() { self.moverA( "TC" ); };
   var bTR = makePaddedBtn( this, "Top Right" );     bTR.onClick = function() { self.moverA( "TR" ); };
   var bML = makePaddedBtn( this, "Left Vert." );
   bML.toolTip = "Rotate entire rectangle vertically (-90\u00B0) and place on the left side.";
   bML.onClick = function()
   {
      self.rotacion = 1;
      if ( self.cbRot != null )
         self.cbRot.currentItem = 1;
      self.moverA( "ML" );
      self.actualizarPreview();
   };
   var bC  = makePaddedBtn( this, "Center" );        bC.onClick  = function() { self.moverA( "C" ); };
   var bMR = makePaddedBtn( this, "Right Vert." );
   bMR.toolTip = "Rotate entire rectangle vertically (+90\u00B0) and place on the right side.";
   bMR.onClick = function()
   {
      self.rotacion = 2;
      if ( self.cbRot != null )
         self.cbRot.currentItem = 2;
      self.moverA( "MR" );
      self.actualizarPreview();
   };
   var bBL = makePaddedBtn( this, "Bottom Left" );   bBL.onClick = function() { self.moverA( "BL" ); };
   var bBC = makePaddedBtn( this, "Bottom Center" ); bBC.onClick = function() { self.moverA( "BC" ); };
   var bBR = makePaddedBtn( this, "Bottom Right" );  bBR.onClick = function() { self.moverA( "BR" ); };
   var alignBtns = new Array( bTL, bTC, bTR, bML, bC, bMR, bBL, bBC, bBR );
   var maxAlignW = 108;
   for ( var k = 0; k < alignBtns.length; ++k )
   {
      if ( alignBtns[k].minWidth > maxAlignW )
         maxAlignW = alignBtns[k].minWidth;
      if ( alignBtns[k].width > maxAlignW )
         maxAlignW = alignBtns[k].width;
   }
   for ( var k = 0; k < alignBtns.length; ++k )
      alignBtns[k].setFixedWidth( maxAlignW );
   var gridRow1 = new HorizontalSizer; gridRow1.spacing = 5;
   gridRow1.addStretch(); gridRow1.add( bTL ); gridRow1.add( bTC ); gridRow1.add( bTR ); gridRow1.addStretch();
   var gridRow2 = new HorizontalSizer; gridRow2.spacing = 5;
   gridRow2.addStretch(); gridRow2.add( bML ); gridRow2.add( bC ); gridRow2.add( bMR ); gridRow2.addStretch();
   var gridRow3 = new HorizontalSizer; gridRow3.spacing = 5;
   gridRow3.addStretch(); gridRow3.add( bBL ); gridRow3.add( bBC ); gridRow3.add( bBR ); gridRow3.addStretch();
   var alignGridSizer = new VerticalSizer; alignGridSizer.spacing = 4;
   alignGridSizer.add( gridRow1 ); alignGridSizer.add( gridRow2 ); alignGridSizer.add( gridRow3 );
   sPrev.add( rPreTop );
   sPrev.add( rPreObjRow );
   sPrev.add( this.objFilterBox );
   sPrev.add( this.progressBarCtrl );
   sPrev.add( this.previewCtrl, 100 );
   sPrev.add( alignGridSizer );
   gPrev.sizer = sPrev;
   var splitSizer = new HorizontalSizer;
   splitSizer.spacing = 8;
   splitSizer.add( leftContainer, 0 );
   splitSizer.add( gPrev, 100 );
   this.exportarParametrosInstancia = function()
   {
      Parameters.clear();
      var cfg = self.obtenerObjetoConfig();
      Parameters.set( "opacM", cfg.opacidadMarco );
      Parameters.set( "edgeSmooth", cfg.edgeSmooth );
      Parameters.set( "lineSpacing", cfg.lineSpacing );
      Parameters.set( "syncOpacity", cfg.syncOpacity );
      Parameters.set( "grosor", cfg.grosorMarco );
      Parameters.set( "colM", cfg.colorMarco );
      Parameters.set( "margH", cfg.margenH );
      Parameters.set( "margV", cfg.margenV );
      Parameters.set( "alineacion", cfg.alineacion );
      Parameters.set( "rotacion", cfg.rotacion );
      Parameters.set( "posX", cfg.posX );
      Parameters.set( "posY", cfg.posY );
      Parameters.set( "objCol", cfg.objectsColor );
      Parameters.set( "showDeepSky", cfg.showDeepSky );
      Parameters.set( "showStars", cfg.showStars );
      Parameters.set( "logoPath", cfg.logoPath );
      Parameters.set( "logoOpac", cfg.logoOpacity );
      Parameters.set( "logoScale", cfg.logoScale );
      Parameters.set( "logoPosX", cfg.logoPosX );
      Parameters.set( "logoPosY", cfg.logoPosY );
      Parameters.set( "numRows", cfg.lineas.length );
      for ( var i = 0; i < cfg.lineas.length; ++i )
      {
         var ln = cfg.lineas[i];
         Parameters.set( "txt_" + i, ln.texto );
         Parameters.set( "fam_" + i, ln.fuente );
         Parameters.set( "tam_" + i, ln.tamano );
         Parameters.set( "opa_" + i, ln.opacidad );
         Parameters.set( "neg_" + i, ln.negrita );
         Parameters.set( "cur_" + i, ln.cursiva );
         Parameters.set( "col_" + i, ln.color );
      }
   };
   this.importarParametrosInstancia = function( skipPreview )
   {
      if ( !Parameters.has( "numRows" ) )
         return;
      var n = Math.max( 1, Math.min( 10, Parameters.getInteger( "numRows" ) ) );
      var lineas = new Array();
      for ( var i = 0; i < n; ++i )
      {
         lineas.push( {
            texto: Parameters.has( "txt_" + i ) ? Parameters.getString( "txt_" + i ) : "",
            fuente: Parameters.has( "fam_" + i ) ? Parameters.getString( "fam_" + i ) : defFam,
            tamano: Parameters.has( "tam_" + i ) ? Parameters.getInteger( "tam_" + i ) : 26,
            opacidad: Parameters.has( "opa_" + i ) ? Parameters.getInteger( "opa_" + i ) : 100,
            negrita: Parameters.has( "neg_" + i ) ? Parameters.getBoolean( "neg_" + i ) : false,
            cursiva: Parameters.has( "cur_" + i ) ? Parameters.getBoolean( "cur_" + i ) : false,
            color: Parameters.has( "col_" + i ) ? Parameters.getUInt( "col_" + i ) : 0xFFFFFFFF
         } );
      }
      var cfg = {
         opacidadMarco: Parameters.has( "opacM" ) ? Parameters.getInteger( "opacM" ) : self.opacidadMarco,
         edgeSmooth: Parameters.has( "edgeSmooth" ) ? Parameters.getInteger( "edgeSmooth" ) : self.edgeSmooth,
         lineSpacing: Parameters.has( "lineSpacing" ) ? Parameters.getInteger( "lineSpacing" ) : self.lineSpacing,
         syncOpacity: Parameters.has( "syncOpacity" ) ? Parameters.getBoolean( "syncOpacity" ) : self.syncOpacity,
         grosorMarco: Parameters.has( "grosor" ) ? Parameters.getInteger( "grosor" ) : self.grosorMarco,
         colorMarco: Parameters.has( "colM" ) ? Parameters.getUInt( "colM" ) : self.colorMarco,
         objectsColor: Parameters.has( "objCol" ) ? Parameters.getUInt( "objCol" ) : self.objectsColor,
         showDeepSky: Parameters.has( "showDeepSky" ) ? Parameters.getBoolean( "showDeepSky" ) : false,
         showStars: Parameters.has( "showStars" ) ? Parameters.getBoolean( "showStars" ) : false,
         margenH: Parameters.has( "margH" ) ? Parameters.getInteger( "margH" ) : self.margenH,
         margenV: Parameters.has( "margV" ) ? Parameters.getInteger( "margV" ) : self.margenV,
         alineacion: Parameters.has( "alineacion" ) ? Parameters.getInteger( "alineacion" ) : self.alineacion,
         rotacion: Parameters.has( "rotacion" ) ? Parameters.getInteger( "rotacion" ) : self.rotacion,
         posX: Parameters.has( "posX" ) ? Parameters.getInteger( "posX" ) : self.posX,
         posY: Parameters.has( "posY" ) ? Parameters.getInteger( "posY" ) : self.posY,
         logoPath: Parameters.has( "logoPath" ) ? Parameters.getString( "logoPath" ) : self.logoPath,
         logoOpacity: Parameters.has( "logoOpac" ) ? Parameters.getInteger( "logoOpac" ) : self.logoOpacity,
         logoScale: Parameters.has( "logoScale" ) ? Parameters.getInteger( "logoScale" ) : self.logoScale,
         logoPosX: Parameters.has( "logoPosX" ) ? Parameters.getInteger( "logoPosX" ) : self.logoPosX,
         logoPosY: Parameters.has( "logoPosY" ) ? Parameters.getInteger( "logoPosY" ) : self.logoPosY,
         lineas: lineas
      };
      self.aplicarObjetoConfig( cfg, skipPreview );
   };
   this.resetearParametros = function()
   {
      self.showDeepSky = false;
      self.showStars = false;
      self.detectedObjects = new Array();
      self.cachedObjOverlayBmp = null;
      if ( self.cachedDeepSky != null )
      {
         for ( var i = 0; i < self.cachedDeepSky.length; ++i )
            self.cachedDeepSky[i].visible = true;
      }
      if ( self.cachedStars != null )
      {
         for ( var j = 0; j < self.cachedStars.length; ++j )
            self.cachedStars[j].visible = true;
      }
      if ( self.treeObjects != null )
      {
         self.updatingTreeObjects = true;
         for ( var n = 0; n < self.treeObjects.numberOfChildren; ++n )
            self.treeObjects.child( n ).checked = true;
         self.updatingTreeObjects = false;
      }
      if ( self.actualizarEstiloBotonesObj != null )
         self.actualizarEstiloBotonesObj();
      if ( self.actualizarComboObjetos != null )
         self.actualizarComboObjetos();
      var defCfg = {
         opacidadMarco: 100,
         edgeSmooth: 50,
         lineSpacing: 6,
         syncOpacity: false,
         grosorMarco: 2,
         colorMarco: 0xFFFFFFFF,
         objectsColor: 0xFF7CE8FF,
         margenH: 24,
         margenV: 38,
         alineacion: 0,
         rotacion: 0,
         posX: 40,
         posY: 40,
         logoPath: "",
         logoOpacity: 100,
         logoScale: 100,
         logoPosX: 40,
         logoPosY: 220,
         lineas: [
            { texto: "M42 - Orion Nebula",              fuente: defFam, tamano: 48, opacidad: 100, negrita: true,  cursiva: false, color: 0xFFFFFFFF },
            { texto: "Telescope 80ED | ASI2600MC",      fuente: defFam, tamano: 30, opacidad: 100, negrita: false, cursiva: false, color: 0xFFFFFFFF },
            { texto: "Integration: 4h 30m (54 x 300s)", fuente: defFam, tamano: 28, opacidad: 100, negrita: false, cursiva: false, color: 0xFFFFFFFF },
            { texto: "@YourAstroHandle",                fuente: defFam, tamano: 28, opacidad: 100, negrita: false, cursiva: true,  color: 0xFFFFFFFF }
         ]
      };
      self.aplicarObjetoConfig( defCfg );
   };
   this.newInstanceButton = new ToolButton( this );
   this.newInstanceButton.icon = this.scaledResource( ":/process-interface/new-instance.png" );
   this.newInstanceButton.setScaledFixedSize( 22, 22 );
   this.newInstanceButton.toolTip = "Drag this triangle to the PixInsight workspace to save a process instance.";
   this.newInstanceButton.onMousePress = function()
   {
      self.guardarAjustes();
      self.exportarParametrosInstancia();
      this.hasFocus = true;
      this.pushed = false;
      self.newInstance();
   };
   var bReset = makePaddedBtn( this, "Reset", ":/icons/reload.png" );
   bReset.toolTip = "Reset all parameters and text lines to default values (100% opacity).";
   bReset.onClick = function() { self.resetearParametros(); };
   var bSaveTpl = makePaddedBtn( this, "Save Template..." );
   bSaveTpl.onClick = function()
   {
      var sfd = new SaveFileDialog;
      sfd.caption = "Save signature template";
      sfd.filters = new Array( new Array( "JSON Templates", "*.json" ) );
      sfd.initialPath = "SignatureTemplate.json";
      if ( sfd.execute() )
      {
         try
         {
            File.writeTextFile( getDialogFilePath( sfd ), JSON.stringify( self.obtenerObjetoConfig(), null, 3 ) );
            self.guardarAjustes();
         }
         catch ( e )
         {
            ( new MessageBox( "Error saving template: " + e.message, "Error", StdIcon_Error, StdButton_Ok ) ).execute();
         }
      }
   };
   var bLoadTpl = makePaddedBtn( this, "Load Template..." );
   bLoadTpl.onClick = function()
   {
      var ofd = new OpenFileDialog;
      ofd.caption = "Load signature template";
      ofd.filters = new Array( new Array( "JSON Templates", "*.json" ) );
      if ( ofd.execute() )
      {
         try
         {
            self.aplicarObjetoConfig( JSON.parse( File.readTextFile( getDialogFilePath( ofd ) ) ) );
         }
         catch ( e )
         {
            ( new MessageBox( "Error loading template: " + e.message, "Error", StdIcon_Error, StdButton_Ok ) ).execute();
         }
      }
   };
   var bExp = makePaddedBtn( this, "Export PNG..." );
   bExp.onClick = function()
   {
      var bmp = renderBitmap( self );
      if ( bmp == null )
         return;
      var sfd = new SaveFileDialog;
      sfd.caption = "Save transparent signature as PNG";
      sfd.filters = new Array( new Array( "PNG Images", "*.png" ) );
      sfd.initialPath = "SignatureStamp.png";
      if ( sfd.execute() )
      {
         bmp.save( getDialogFilePath( sfd ) );
         self.guardarAjustes();
      }
   };
   this.finalStampBmp = null;
   this.finalLogoBmp  = null;
   this.finalObjBmp   = null;
   var bOk = makePaddedBtn( this, "Embed in View", ":/icons/ok.png" );
   bOk.onClick = function()
   {
      self.finalStampBmp = renderBitmap( self );
      self.finalLogoBmp = buildOverlayBitmap( self.logoSrcBmp, self.logoOpacity, self.logoScale );
      var visObjs = self.obtenerObjetosVisibles();
      if ( ( self.showDeepSky || self.showStars ) && visObjs.length > 0 && self.targetView != null && !self.targetView.isNull )
         self.finalObjBmp = renderObjectsAnnotationBitmap( self.targetView.image.width, self.targetView.image.height, visObjs, self.defFontFamily, self.objectsColor );
      else
         self.finalObjBmp = null;
      self.guardarAjustes();
      self.ok();
   };
   var bCa = makePaddedBtn( this, "Cancel", ":/icons/cancel.png" );
   bCa.onClick = function() { self.cancel(); };
   var sBtn = new HorizontalSizer;
   sBtn.spacing = 5;
   sBtn.add( this.newInstanceButton );
   sBtn.add( bReset );
   sBtn.addSpacing( 3 );
   sBtn.add( bSaveTpl );
   sBtn.add( bLoadTpl );
   sBtn.add( bExp );
   sBtn.addStretch();
   sBtn.add( bOk );
   sBtn.add( bCa );
   var mainS = new VerticalSizer;
   mainS.margin = 6;
   mainS.spacing = 5;
   mainS.add( splitSizer, 100 );
   mainS.add( sBtn );
   this.sizer = mainS;
   this.windowTitle = SCRIPT_TITULO + " " + SCRIPT_VERSION;
   this.actualizarAnchosColumnas();
   if ( !this.isHeadless )
      this.adjustToContents();
   if ( Parameters.has( "numRows" ) )
      this.importarParametrosInstancia( this.isHeadless );
   else if ( !this.isHeadless )
      this.actualizarPreview();
}
FirmaDialog.prototype = new Dialog;
var NORM_LUT_255 = new Array( 256 );
for ( var _gi = 0; _gi < 256; ++_gi )
   NORM_LUT_255[_gi] = _gi / 255.0;
function blendBitmapOnImage( img, bmp, offsetX, offsetY )
{
   if ( bmp == null || img == null )
      return;
   var bw = bmp.width;
   var bh = bmp.height;
   var yStart = Math.max( 0, -offsetY );
   var yEnd   = Math.min( bh, img.height - offsetY );
   var xStart = Math.max( 0, -offsetX );
   var xEnd   = Math.min( bw, img.width - offsetX );
   if ( xStart >= xEnd || yStart >= yEnd )
      return;
   var ch = img.isColor ? 3 : 1;
   for ( var y = yStart; y < yEnd; ++y )
   {
      var iy = offsetY + y;
      for ( var x = xStart; x < xEnd; ++x )
      {
         var px = bmp.pixel( x, y );
         var aInt = Color.alpha( px );
         if ( aInt === 0 )
            continue;
         var al = aInt / 255.0;
         var invAl = 1.0 - al;
         var rNorm = NORM_LUT_255[Color.red( px )];
         var gNorm = NORM_LUT_255[Color.green( px )];
         var bNorm = NORM_LUT_255[Color.blue( px )];
         var ix = offsetX + x;
         if ( ch == 3 )
         {
            var o0 = img.sample( ix, iy, 0 ); if ( o0 < 0.0 ) o0 = 0.0; else if ( o0 > 1.0 ) o0 = 1.0;
            var o1 = img.sample( ix, iy, 1 ); if ( o1 < 0.0 ) o1 = 0.0; else if ( o1 > 1.0 ) o1 = 1.0;
            var o2 = img.sample( ix, iy, 2 ); if ( o2 < 0.0 ) o2 = 0.0; else if ( o2 > 1.0 ) o2 = 1.0;
            img.setSample( o0 * invAl + rNorm * al, ix, iy, 0 );
            img.setSample( o1 * invAl + gNorm * al, ix, iy, 1 );
            img.setSample( o2 * invAl + bNorm * al, ix, iy, 2 );
         }
         else
         {
            var oG = img.sample( ix, iy, 0 ); if ( oG < 0.0 ) oG = 0.0; else if ( oG > 1.0 ) oG = 1.0;
            var lum = rNorm * 0.299 + gNorm * 0.587 + bNorm * 0.114;
            img.setSample( oG * invAl + lum * al, ix, iy, 0 );
         }
      }
   }
}
function componerSobreImagen( img, stampBmp, posX, posY, logoBmp, logoPosX, logoPosY, objBmp )
{
   if ( objBmp != null )
      blendBitmapOnImage( img, objBmp, 0, 0 );
   if ( stampBmp != null )
      blendBitmapOnImage( img, stampBmp, posX, posY );
   if ( logoBmp != null )
      blendBitmapOnImage( img, logoBmp, logoPosX, logoPosY );
}
function aplicar( d )
{
   var v = d.targetView;
   if ( v == null || v.isNull )
      return;
   var stampBmp = ( d.finalStampBmp != null ) ? d.finalStampBmp : renderBitmap( d );
   var logoBmp = ( d.finalLogoBmp != null ) ? d.finalLogoBmp : buildOverlayBitmap( d.logoSrcBmp, d.logoOpacity, d.logoScale );
   var objBmp  = d.finalObjBmp;
   if ( objBmp == null && ( d.showDeepSky || d.showStars ) )
   {
      if ( d.detectedObjects == null || d.detectedObjects.length == 0 )
         d.reconstruirListaObjetos();
      var visObjs = d.obtenerObjetosVisibles();
      if ( visObjs.length > 0 )
         objBmp = renderObjectsAnnotationBitmap( v.image.width, v.image.height, visObjs, d.defFontFamily, d.objectsColor );
   }
   if ( stampBmp == null && logoBmp == null && objBmp == null )
      return;
   v.beginProcess();
   componerSobreImagen( v.image, stampBmp, d.posX, d.posY, logoBmp, d.logoPosX, d.logoPosY, objBmp );
   v.endProcess();
   Console.noteln( "Signature, overlay and object annotations embedded in " + v.id );
}
function main()
{
   if ( ImageWindow.windows.length == 0 )
   {
      ( new MessageBox( "Please open at least one image before running the script.", "Error", StdIcon_Error, StdButton_Ok ) ).execute();
      return;
   }
   if ( Parameters.isViewTarget )
   {
      var dlgInst = new FirmaDialog( Parameters.targetView, true );
      aplicar( dlgInst );
      return;
   }
   var dlg = new FirmaDialog( null, false );
   if ( dlg.execute() )
      aplicar( dlg );
}
main();