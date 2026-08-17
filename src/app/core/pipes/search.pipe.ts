import { Pipe, PipeTransform } from '@angular/core';
import { Iproduct } from '../interface/iproduct';

@Pipe({
  name: 'search',
  standalone: true
})
export class SearchPipe implements PipeTransform {

  transform(data: Iproduct[] | null | undefined, searchkey: string): Iproduct[] {

    // لو مفيش داتا رجّع array فاضية
    if (!data) return [];

    // لو مفيش searchKey رجّع الداتا زي ما هي
    if (!searchkey) return data;

    return data.filter(product =>
      product.title?.toLowerCase().includes(searchkey.toLowerCase())
    );
  }

}